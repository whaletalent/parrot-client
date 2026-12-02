import type { ChatMessage, ServerMsg, User } from "@parrot/protocol";

/** A scriptable stand-in for the browser WebSocket. */
export class FakeWs {
  static instances: FakeWs[] = [];
  readyState = 0;
  sent: string[] = [];
  closedWith: number | null = null;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: unknown }) => void) | null = null;
  onclose: ((ev: { code: number }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(public url: string) {
    FakeWs.instances.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  close(code = 1000) {
    this.closedWith = code;
    this.readyState = 3;
  }
  // server side
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  receive(msg: ServerMsg) {
    this.onmessage?.({ data: JSON.stringify(msg) });
  }
  serverClose(code: number) {
    this.readyState = 3;
    this.onclose?.({ code });
  }
  fail() {
    this.readyState = 3;
    this.onerror?.();
    this.onclose?.({ code: 1006 });
  }
  frames(): Array<Record<string, unknown>> {
    return this.sent.map((s) => JSON.parse(s) as Record<string, unknown>);
  }
  static last(): FakeWs {
    return FakeWs.instances[FakeWs.instances.length - 1]!;
  }
}

/** A scriptable stand-in for `document` (visibility changes). */
export class FakeDoc {
  visibilityState: "visible" | "hidden" = "visible";
  private listeners: Array<() => void> = [];
  addEventListener(_type: "visibilitychange", cb: () => void) {
    this.listeners.push(cb);
  }
  setVisibility(v: "visible" | "hidden") {
    this.visibilityState = v;
    for (const cb of this.listeners) cb();
  }
}

const b64url = (o: unknown) =>
  btoa(JSON.stringify(o))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export function token(over: Record<string, unknown> = {}): string {
  const iat = Math.floor(Date.now() / 1000);
  const claims = {
    iss: "https://host.example",
    sub: "u1",
    room: "lobby",
    nick: "Ana",
    color: "#e4572e",
    iat,
    exp: iat + 300,
    ...over,
  };
  return `${b64url({ alg: "HS256" })}.${b64url(claims)}.sig`;
}

export const ana: User = { id: "u1", nick: "Ana", color: "#e4572e" };
export const bob: User = { id: "u2", nick: "Bob", color: "#3366ff" };

let seq = 0;
export const msg = (
  user: User,
  text: string,
  clientId?: string,
): ChatMessage => ({
  id: (1_000_000 + seq++).toString(36).padStart(9, "0"),
  user,
  text,
  ts: Date.now(),
  ...(clientId ? { clientId } : {}),
});

export const welcome = (
  history: ChatMessage[] = [],
  unread = 0,
  users: User[] = [ana, bob],
): ServerMsg => ({
  type: "welcome",
  you: ana,
  users,
  history,
  unread,
});
