import {
  checkText,
  decodeClaimsUnverified,
  LIMITS,
  type ErrorCode,
  type ServerMsg,
} from "@parrot/protocol";
import { Socket, type WsCtor } from "./socket";
import {
  applyMessage,
  createState,
  failOldestPending,
  mergeHistory,
  newestServerId,
  resetState,
  type ParrotState,
  type Status,
} from "./state";

export { backoffDelay } from "./socket";
export type { WsCtor, WsLike } from "./socket";
export { keyOf } from "./state";
export type { ParrotState, Status, ViewMessage } from "./state";

export type RuntimeEvent =
  | "ready"
  | "message"
  | "unread"
  | "presence"
  | "status"
  | "error"
  | "token-expiring";

type VisibilitySource = {
  readonly visibilityState: string;
  addEventListener(type: "visibilitychange", cb: () => void): void;
};

export type RuntimeDeps = {
  WebSocket: WsCtor;
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
  now: () => number;
  random: () => number;
  uuid: () => string;
  document: VisibilitySource | undefined;
  /** URL of the bundle; its origin is the default server. */
  moduleUrl: string;
};

const READ_DEBOUNCE_MS = 300;
/** Server errors that answer a `message` frame, so they fail the oldest one in flight. */
const SEND_ERRORS: readonly ErrorCode[] = ["rate_limited", "too_long", "empty"];

/** `origin + "/ws"` of an http(s) or ws(s) URL, with a ws(s) scheme. */
export function defaultServerUrl(moduleUrl: string): string {
  const url = new URL(moduleUrl);
  const scheme = {
    "http:": "ws:",
    "https:": "wss:",
    "ws:": "ws:",
    "wss:": "wss:",
  }[url.protocol];
  if (!scheme) throw new TypeError(`unsupported server URL: ${moduleUrl}`);
  return `${scheme}//${url.host}/ws`;
}

/**
 * A v4 UUID. `crypto.randomUUID` exists only in secure contexts, so plain-http
 * hosts fall back to `getRandomValues`, then to `Math.random`.
 */
export function randomId(
  c: Partial<Pick<Crypto, "randomUUID" | "getRandomValues">> | undefined,
): string {
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof c?.getRandomValues === "function") c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * A plain deep copy of JSON data. Event details must never be the reactive
 * state itself: a listener could mutate it, and a Proxy cannot be cloned.
 */
export function snapshot<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

type Session = {
  /** iss + room + sub + server: same key → re-auth, otherwise reconnect. */
  key: string;
  url: string;
  token: string;
  exp: number;
  socket: Socket | null;
  refresh: unknown;
  read: unknown;
};

export class Runtime {
  readonly state: ParrotState = createState();
  private session: Session | null = null;
  private readonly openIds = new Set<symbol>();
  private readonly listeners = new Map<
    RuntimeEvent,
    Set<(detail: unknown) => void>
  >();

  constructor(private readonly deps: RuntimeDeps) {
    deps.document?.addEventListener("visibilitychange", () =>
      this.syncReading(),
    );
  }

  setToken(token: string | null, server?: string): void {
    if (token === null) {
      this.teardown();
      resetState(this.state, "idle");
      this.emit("status", "idle");
      return;
    }
    const claims = decodeClaimsUnverified(token);
    if (!claims) {
      this.teardown();
      resetState(this.state, "needs-token");
      this.state.error = "auth_failed";
      this.emit("status", "needs-token");
      this.emit("error", { code: "auth_failed", message: "invalid token" });
      return;
    }
    let base: string;
    try {
      base = defaultServerUrl(server ?? this.deps.moduleUrl);
    } catch (err) {
      this.teardown();
      resetState(this.state, "idle");
      this.fail("invalid server URL", err);
      return;
    }
    const key = JSON.stringify([claims.iss, claims.room, claims.sub, base]);
    const s = this.session;

    if (s && s.key === key) {
      if (s.token === token) return;
      s.token = token;
      s.exp = claims.exp;
      this.scheduleRefresh();
      if (s.socket) {
        // Open: re-auth in place. Still connecting: `open` sends the new token.
        if (s.socket.isOpen) s.socket.send({ type: "auth", token });
      } else {
        this.connect();
      }
      return;
    }

    this.teardown();
    resetState(this.state, "idle");
    const params = new URLSearchParams({
      tenant: claims.iss,
      room: claims.room,
    });
    this.session = {
      key,
      url: `${base}?${params}`,
      token,
      exp: claims.exp,
      socket: null,
      refresh: null,
      read: null,
    };
    this.scheduleRefresh();
    this.connect();
  }

  send(text: string): { ok: boolean; code?: ErrorCode } {
    const checked = checkText(text);
    if (!checked.ok) return { ok: false, code: checked.code };
    const socket = this.session?.socket;
    const you = this.state.you;
    if (!socket?.isOpen || this.state.status !== "online" || !you)
      return { ok: false };
    const clientId = this.deps.uuid();
    if (!socket.send({ type: "message", text: checked.text, clientId }))
      return { ok: false };
    this.state.messages.push({
      id: `local:${clientId}`,
      user: you,
      text: checked.text,
      ts: this.deps.now(),
      clientId,
      pending: true,
    });
    return { ok: true };
  }

  setOpen(id: symbol, open: boolean): void {
    if (open) this.openIds.add(id);
    else this.openIds.delete(id);
    this.syncReading();
  }

  on(event: RuntimeEvent, cb: (detail: unknown) => void): () => void {
    let set = this.listeners.get(event);
    if (!set) this.listeners.set(event, (set = new Set()));
    set.add(cb);
    return () => set.delete(cb);
  }

  // --- internals ---

  private emit(event: RuntimeEvent, detail: unknown): void {
    for (const cb of [...(this.listeners.get(event) ?? [])]) {
      try {
        // One copy per listener, so no listener sees another's mutations.
        cb(snapshot(detail));
      } catch (err) {
        console.error("[parrot] listener failed", err);
      }
    }
  }

  /** Unrecoverable without new input: warn, report and show `unavailable`. */
  private fail(message: string, err: unknown): void {
    console.warn(`[parrot] ${message}`, err);
    this.setStatus("unavailable");
    this.emit("error", { code: null, message });
  }

  private setStatus(status: Status): void {
    if (this.state.status === status) return;
    this.state.status = status;
    this.emit("status", status);
  }

  private connect(): void {
    const s = this.session!;
    this.setStatus("connecting");
    const socket = new Socket(s.url, this.deps.WebSocket, this.deps, {
      open: () => socket.send({ type: "auth", token: s.token }),
      message: (msg) => this.onServer(socket, msg),
      drop: (failures) =>
        this.setStatus(failures >= 3 ? "unavailable" : "offline"),
      unusable: (err) => {
        s.socket = null;
        this.clearTimer("refresh");
        this.fail("the browser refused the connection", err);
      },
      fatal: () => {
        s.socket = null;
        this.clearTimer("refresh");
        this.setStatus("needs-token");
        this.emit("token-expiring", { exp: s.exp });
      },
    });
    s.socket = socket;
    socket.start();
  }

  private onServer(socket: Socket, msg: ServerMsg): void {
    const st = this.state;
    switch (msg.type) {
      case "welcome":
        socket.healthy();
        st.you = msg.you;
        st.users = msg.users;
        st.error = null;
        mergeHistory(st, msg.history);
        st.unread = this.reading ? 0 : msg.unread;
        this.setStatus("online");
        this.emit("ready", { you: msg.you, users: msg.users });
        this.emit("presence", st.users);
        this.emit("unread", st.unread);
        if (this.reading) this.scheduleRead();
        return;
      case "joined":
        if (!st.users.some((u) => u.id === msg.user.id)) {
          st.users.push(msg.user);
          this.emit("presence", st.users);
        }
        return;
      case "left":
        st.users = st.users.filter((u) => u.id !== msg.userId);
        this.emit("presence", st.users);
        return;
      case "message":
        applyMessage(st, msg.message);
        this.emit("message", msg.message);
        if (this.reading) this.scheduleRead();
        else if (msg.message.user.id !== st.you?.id) {
          st.unread++;
          this.emit("unread", st.unread);
        }
        return;
      case "error":
        st.error = msg.code;
        if (SEND_ERRORS.includes(msg.code)) failOldestPending(st);
        this.emit("error", { code: msg.code, message: msg.message });
        return;
    }
  }

  private get reading(): boolean {
    const visible =
      (this.deps.document?.visibilityState ?? "visible") === "visible";
    return this.openIds.size > 0 && visible;
  }

  private syncReading(): void {
    if (!this.reading || !this.session) return;
    if (this.state.unread !== 0) {
      this.state.unread = 0;
      this.emit("unread", 0);
    }
    this.scheduleRead();
  }

  private scheduleRead(): void {
    const s = this.session;
    if (!s) return;
    this.clearTimer("read");
    s.read = this.deps.setTimeout(() => {
      s.read = null;
      const upTo = newestServerId(this.state.messages);
      if (
        !upTo ||
        (this.state.lastReadId !== null && upTo <= this.state.lastReadId)
      )
        return;
      if (s.socket?.send({ type: "read", upTo })) this.state.lastReadId = upTo;
    }, READ_DEBOUNCE_MS);
  }

  private scheduleRefresh(): void {
    const s = this.session!;
    this.clearTimer("refresh");
    const at = (s.exp - LIMITS.refreshLeadS) * 1000;
    s.refresh = this.deps.setTimeout(
      () => {
        s.refresh = null;
        this.emit("token-expiring", { exp: s.exp });
      },
      Math.max(0, at - this.deps.now()),
    );
  }

  private clearTimer(name: "refresh" | "read"): void {
    const s = this.session;
    if (s && s[name] !== null) {
      this.deps.clearTimeout(s[name]);
      s[name] = null;
    }
  }

  private teardown(): void {
    if (!this.session) return;
    this.clearTimer("refresh");
    this.clearTimer("read");
    this.session.socket?.stop();
    this.session = null;
  }
}

export function createRuntime(deps: RuntimeDeps): Runtime {
  return new Runtime(deps);
}

let singleton: Runtime | null = null;

/** The runtime every Parrot element on the page shares. */
export function getRuntime(): Runtime {
  singleton ??= createRuntime({
    WebSocket: globalThis.WebSocket as unknown as WsCtor,
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (h) =>
      globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
    now: () => Date.now(),
    random: () => Math.random(),
    uuid: () => randomId(globalThis.crypto),
    document: typeof document === "undefined" ? undefined : document,
    moduleUrl: import.meta.url,
  });
  return singleton;
}
