import { DurableObject } from "cloudflare:workers";
import {
  CLOSE,
  LIMITS,
  checkText,
  parseClient,
  type ChatMessage,
  type ErrorCode,
  type ServerMsg,
  type User,
} from "@parrot/protocol";
import { verifyToken } from "./auth";
import { RoomStore } from "./room-store";
import { loadTenants, type Env } from "./tenants";

/**
 * Per-socket state, kept in the WebSocket attachment so it survives hibernation.
 * `closed` marks a socket the server closed (or saw close) so it no longer counts for presence.
 */
export type Attachment = {
  state: "pending" | "authed" | "closed";
  tenant: string;
  room: string;
  user?: User;
  exp?: number;
  openedAt: number;
};

const MAX_FRAME_BYTES = 4096;
const CLIENT_ID_MAX = 64;
const ID_WIDTH = 9; // base36 ms timestamps stay 8–9 chars until the year 5188
const MESSAGE_ID_RE = new RegExp(`^[0-9a-z]{${ID_WIDTH}}$`);
/** A room with no sockets and no activity for this long loses its history. */
const IDLE_WIPE_MS = 24 * 60 * 60 * 1000;

const attachmentOf = (ws: WebSocket) =>
  ws.deserializeAttachment() as Attachment;

/** `exp` is in seconds (JWT); an authed socket expires at that instant. */
const expiresAt = (a: Attachment) =>
  a.state === "authed" && a.exp !== undefined ? a.exp * 1000 : null;

function frameTooBig(raw: string): boolean {
  // UTF-8 bytes >= UTF-16 units, so the cheap length check settles most frames.
  return (
    raw.length > MAX_FRAME_BYTES ||
    new TextEncoder().encode(raw).byteLength > MAX_FRAME_BYTES
  );
}

export class RoomDO extends DurableObject<Env> {
  readonly store: RoomStore;
  /** Send times per `sub` (sliding window). In memory: resets on hibernation, accepted. */
  private readonly sent = new Map<string, number[]>();
  private lastStamp = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.store = new RoomStore(ctx.storage.sql);
  }

  async fetch(req: Request): Promise<Response> {
    if (req.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response("expected a websocket upgrade", { status: 426 });
    const url = new URL(req.url);
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({
      state: "pending",
      tenant: url.searchParams.get("tenant") ?? "",
      room: url.searchParams.get("room") ?? "",
      openedAt: Date.now(),
    } satisfies Attachment);
    await this.scheduleAlarm();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const att = attachmentOf(ws);
    if (att.state === "closed") return;
    const msg =
      typeof raw === "string" && !frameTooBig(raw) ? parseClient(raw) : null;
    if (!msg) return this.sendError(ws, "bad_message", "malformed frame");
    if (msg.type === "auth") return this.onAuth(ws, msg.token);
    if (att.state !== "authed" || !att.user)
      return this.reject(ws, "auth_failed", CLOSE.authFailed, "auth first");
    // The alarm may not have run yet for a token that just lapsed.
    const exp = expiresAt(att);
    if (exp !== null && exp <= Date.now()) {
      this.expire(ws);
      return this.scheduleAlarm();
    }
    if (msg.type === "message")
      return this.onMessage(ws, att.user, msg.text, msg.clientId);
    if (!MESSAGE_ID_RE.test(msg.upTo))
      return this.sendError(ws, "bad_message", "bad message id");
    // A mark past the newest message would hide messages not yet sent.
    const newest = this.store.newestId();
    if (newest !== null && msg.upTo <= newest)
      this.store.setRead(att.user.id, msg.upTo);
  }

  async webSocketClose(ws: WebSocket) {
    if (attachmentOf(ws).state === "closed") return;
    this.markClosed(ws);
    await this.scheduleAlarm();
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
  }

  /**
   * Reads only attachments and storage, so it behaves the same on a fresh
   * instance woken from hibernation.
   */
  async alarm() {
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const a = attachmentOf(ws);
      const exp = expiresAt(a);
      if (a.state === "pending" && a.openedAt + LIMITS.authTimeoutMs <= now)
        this.closeSocket(ws, CLOSE.authTimeout, "auth timeout");
      else if (exp !== null && exp <= now) this.expire(ws);
    }
    const idleSince = this.store.lastActivity();
    if (!this.hasOpenSockets() && idleSince !== null)
      if (idleSince + IDLE_WIPE_MS <= now) this.store.wipe();
    await this.scheduleAlarm();
  }

  /**
   * Every time-based deadline of the room; the DO has one alarm, set to the earliest:
   * pending-auth timeouts, authed token expiries and, once nobody is connected,
   * the idle wipe at `lastActivity + 24 h`.
   */
  private deadlines(): number[] {
    const out: number[] = [];
    for (const ws of this.ctx.getWebSockets()) {
      const a = attachmentOf(ws);
      const exp = expiresAt(a);
      if (a.state === "pending") out.push(a.openedAt + LIMITS.authTimeoutMs);
      else if (exp !== null) out.push(exp);
    }
    // While sockets are open the wipe waits; their close reschedules it.
    const idleSince = this.store.lastActivity();
    if (!this.hasOpenSockets() && idleSince !== null)
      out.push(idleSince + IDLE_WIPE_MS);
    return out;
  }

  private hasOpenSockets(): boolean {
    return this.ctx
      .getWebSockets()
      .some((ws) => attachmentOf(ws).state !== "closed");
  }

  private async scheduleAlarm() {
    const due = this.deadlines();
    if (due.length === 0) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(Math.min(...due));
  }

  private async onAuth(ws: WebSocket, token: string) {
    const tenant = loadTenants(this.env).get(attachmentOf(ws).tenant);
    const result = tenant
      ? await verifyToken(token, tenant)
      : ({ ok: false, code: "auth_failed" } as const);
    // Re-read: other events on this socket may have run during the await.
    const att = attachmentOf(ws);
    if (att.state === "closed") return;
    if (!result.ok) {
      const code =
        result.code === "token_expired" ? CLOSE.tokenExpired : CLOSE.authFailed;
      return this.reject(ws, result.code, code, "authentication failed");
    }
    const { claims } = result;

    if (att.state === "authed") {
      if (claims.sub !== att.user?.id || claims.room !== att.room) {
        this.closeSocket(ws, CLOSE.identityChanged, "identity changed");
        return this.scheduleAlarm();
      }
      ws.serializeAttachment({ ...att, exp: claims.exp } satisfies Attachment);
      return this.scheduleAlarm();
    }

    // verifyToken already binds `iss` to this tenant; the iss check is a backstop.
    if (claims.room !== att.room || claims.iss !== att.tenant) {
      this.closeSocket(ws, CLOSE.wrongRoom, "wrong room");
      return this.scheduleAlarm();
    }
    const user: User = {
      id: claims.sub,
      nick: claims.nick,
      color: claims.color,
    };
    const wasPresent = this.presence().has(user.id);
    ws.serializeAttachment({
      ...att,
      state: "authed",
      user,
      exp: claims.exp,
    } satisfies Attachment);
    this.store.touch();
    this.send(ws, {
      type: "welcome",
      you: user,
      users: [...this.presence().values()],
      history: this.store.history(),
      unread: this.store.unreadFor(user.id),
    });
    if (!wasPresent) this.broadcast({ type: "joined", user }, ws);
    await this.scheduleAlarm();
  }

  private onMessage(ws: WebSocket, user: User, text: string, clientId: string) {
    const checked = checkText(text);
    if (!checked.ok) return this.sendError(ws, checked.code, "invalid text");
    if (clientId.length === 0 || clientId.length > CLIENT_ID_MAX)
      return this.sendError(ws, "bad_message", "bad clientId");
    if (!this.allowSend(user.id))
      return this.sendError(ws, "rate_limited", "slow down");
    const message: ChatMessage = {
      id: this.nextId(),
      user,
      text: checked.text,
      ts: Date.now(),
    };
    this.store.append(message);
    this.store.touch();
    this.broadcast({ type: "message", message: { ...message, clientId } });
  }

  private allowSend(sub: string): boolean {
    const now = Date.now();
    // Slide every window and drop the empty ones, so the map stays small.
    for (const [s, times] of this.sent) {
      const recent = times.filter((t) => t > now - LIMITS.rateWindowMs);
      if (recent.length > 0) this.sent.set(s, recent);
      else this.sent.delete(s);
    }
    const recent = this.sent.get(sub) ?? [];
    if (recent.length >= LIMITS.rateMax) return false;
    recent.push(now);
    this.sent.set(sub, recent);
    return true;
  }

  /** Fixed-width base36 of a strictly increasing ms stamp: unique and sortable. */
  private nextId(): string {
    if (this.lastStamp === 0) {
      const newest = this.store.newestId();
      if (newest?.length === ID_WIDTH) this.lastStamp = parseInt(newest, 36);
    }
    this.lastStamp = Math.max(Date.now(), this.lastStamp + 1);
    return this.lastStamp.toString(36).padStart(ID_WIDTH, "0");
  }

  /** Users with at least one authed socket, one entry per `sub`. */
  private presence(): Map<string, User> {
    const users = new Map<string, User>();
    for (const ws of this.ctx.getWebSockets()) {
      const a = attachmentOf(ws);
      if (a.state === "authed" && a.user && !users.has(a.user.id))
        users.set(a.user.id, a.user);
    }
    return users;
  }

  /** Takes the socket out of presence; broadcasts `left` if it was that user's last one. */
  private markClosed(ws: WebSocket) {
    const att = attachmentOf(ws);
    ws.serializeAttachment({ ...att, state: "closed" } satisfies Attachment);
    // The idle clock runs from departure, not from the last message.
    if (!this.hasOpenSockets()) this.store.touch();
    if (
      att.state === "authed" &&
      att.user &&
      !this.presence().has(att.user.id)
    ) {
      this.sent.delete(att.user.id);
      this.broadcast({ type: "left", userId: att.user.id });
    }
  }

  /** Token ran out without a refresh. Callers reschedule the alarm afterwards. */
  private expire(ws: WebSocket) {
    this.sendError(ws, "token_expired", "token expired");
    this.closeSocket(ws, CLOSE.tokenExpired, "token expired");
  }

  /** Server-side close. Callers reschedule the alarm afterwards. */
  private closeSocket(ws: WebSocket, code: number, reason: string) {
    this.markClosed(ws);
    try {
      ws.close(code, reason);
    } catch {
      // already closing
    }
  }

  private async reject(
    ws: WebSocket,
    error: ErrorCode,
    code: number,
    reason: string,
  ) {
    this.sendError(ws, error, reason);
    this.closeSocket(ws, code, reason);
    await this.scheduleAlarm();
  }

  private sendError(ws: WebSocket, code: ErrorCode, message: string) {
    this.send(ws, { type: "error", code, message });
  }

  private send(ws: WebSocket, msg: ServerMsg) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // socket went away; its close event cleans up
    }
  }

  private broadcast(msg: ServerMsg, except?: WebSocket) {
    const frame = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || attachmentOf(ws).state !== "authed") continue;
      try {
        ws.send(frame);
      } catch {
        // ignore; close handler runs separately
      }
    }
  }
}
