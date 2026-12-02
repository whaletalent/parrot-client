import {
  CLOSE,
  parseServer,
  type ClientMsg,
  type ServerMsg,
} from "@parrot/protocol";

/** The subset of the browser WebSocket the runtime uses. */
export interface WsLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen: ((ev: never) => void) | null;
  onmessage: ((ev: { data: unknown }) => void) | null;
  onclose: ((ev: { code: number }) => void) | null;
  onerror: ((ev: never) => void) | null;
}
export type WsCtor = new (url: string) => WsLike;

export type Timers = {
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
  random: () => number;
};

const OPEN = 1;
const BACKOFF_BASE_MS = 500;
const BACKOFF_CAP_MS = 10_000;

/** Exponential backoff from 500 ms with ±20 % jitter, capped at 10 s. */
export function backoffDelay(attempt: number, random: () => number): number {
  const base = BACKOFF_BASE_MS * 2 ** attempt;
  const jitter = 0.8 + random() * 0.4;
  return Math.min(Math.round(base * jitter), BACKOFF_CAP_MS);
}

/** Close codes after which retrying with the same token is pointless. */
const FATAL: readonly number[] = [
  CLOSE.authFailed,
  CLOSE.tokenExpired,
  CLOSE.identityChanged,
  CLOSE.wrongRoom,
];

export type SocketEvents = {
  /** The socket opened; the caller must authenticate. */
  open(): void;
  message(msg: ServerMsg): void;
  /** A non-fatal drop; `failures` counts consecutive failures, retry is scheduled. */
  drop(failures: number): void;
  /** Closed with an auth-related code; no retry until a new token arrives. */
  fatal(code: number): void;
  /** The browser refuses this URL for good (e.g. ws: from an https page). */
  unusable(err: unknown): void;
};

/** One reconnecting WebSocket. `stop()` detaches it for good. */
export class Socket {
  private ws: WsLike | null = null;
  private retry: unknown = null;
  private failures = 0;
  private stopped = false;
  /** The server sent `welcome` on the current WebSocket; only then may we send more than `auth`. */
  private authed = false;

  constructor(
    private readonly url: string,
    private readonly Ws: WsCtor,
    private readonly timers: Timers,
    private readonly events: SocketEvents,
  ) {}

  start(): void {
    if (this.stopped) return;
    this.authed = false;
    let ws: WsLike;
    try {
      ws = new this.Ws(this.url);
    } catch (err) {
      if (err instanceof Error && err.name === "SecurityError")
        return this.events.unusable(err);
      return this.dropped();
    }
    this.ws = ws;
    ws.onopen = () => {
      if (this.ws === ws) this.events.open();
    };
    ws.onmessage = (ev) => {
      if (this.ws !== ws || typeof ev.data !== "string") return;
      const msg = parseServer(ev.data);
      if (msg) this.events.message(msg);
    };
    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.authed = false;
      if (FATAL.includes(ev.code)) return this.events.fatal(ev.code);
      this.dropped();
    };
    ws.onerror = () => {};
  }

  private dropped(): void {
    this.failures++;
    this.events.drop(this.failures);
    this.retry = this.timers.setTimeout(
      () => {
        this.retry = null;
        this.start();
      },
      backoffDelay(this.failures - 1, this.timers.random),
    );
  }

  /** The handshake succeeded; the next drop starts the backoff afresh. */
  healthy(): void {
    this.failures = 0;
    this.authed = true;
  }

  get isOpen(): boolean {
    return this.ws?.readyState === OPEN;
  }

  /** `auth` goes out on any open socket; every other frame waits for `welcome`. */
  send(msg: ClientMsg): boolean {
    if (!this.ws || this.ws.readyState !== OPEN) return false;
    if (msg.type !== "auth" && !this.authed) return false;
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  stop(): void {
    this.stopped = true;
    if (this.retry !== null) this.timers.clearTimeout(this.retry);
    this.retry = null;
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
      try {
        ws.close(1000);
      } catch {
        // already closed
      }
    }
  }
}
