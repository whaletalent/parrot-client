import type { ChatMessage, ServerMsg, User } from "@parrot/protocol";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isProxy } from "vue";
import {
  backoffDelay,
  createRuntime,
  defaultServerUrl,
  getRuntime,
  randomId,
  type Runtime,
  type RuntimeDeps,
} from "../src/runtime/runtime";

class FakeWs {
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
}

class FakeDoc {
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

function token(over: Record<string, unknown> = {}): string {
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

const ana: User = { id: "u1", nick: "Ana", color: "#e4572e" };
const bob: User = { id: "u2", nick: "Bob", color: "#3366ff" };
let seq = 0;
const msg = (user: User, text: string, clientId?: string): ChatMessage => ({
  id: (1_000_000 + seq++).toString(36).padStart(9, "0"),
  user,
  text,
  ts: Date.now(),
  ...(clientId ? { clientId } : {}),
});
const welcome = (history: ChatMessage[] = [], unread = 0): ServerMsg => ({
  type: "welcome",
  you: ana,
  users: [ana],
  history,
  unread,
});

let doc: FakeDoc;
let rt: Runtime;

function make(over: Partial<RuntimeDeps> = {}): Runtime {
  return createRuntime({
    WebSocket: FakeWs,
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
    now: () => Date.now(),
    random: () => 0.5,
    uuid: () => `c${seq++}`,
    document: doc,
    moduleUrl: "https://parrot.example/v1/parrot.js",
    ...over,
  });
}

const last = () => FakeWs.instances[FakeWs.instances.length - 1]!;

async function online(t = token()) {
  rt.setToken(t);
  last().open();
  last().receive(welcome());
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-02T12:00:00Z") });
  FakeWs.instances = [];
  doc = new FakeDoc();
  rt = make();
});
afterEach(() => {
  rt.setToken(null);
  vi.useRealTimers();
});

describe("runtime", () => {
  it("connects once for many consumers", () => {
    expect(getRuntime()).toBe(getRuntime());
    const t = token();
    rt.setToken(t);
    rt.setToken(t);
    rt.setToken(t);
    expect(FakeWs.instances).toHaveLength(1);
    expect(rt.state.status).toBe("connecting");
    last().open();
    expect(last().frames()).toEqual([{ type: "auth", token: t }]);
    last().receive(welcome([msg(bob, "hi")]));
    expect(rt.state.status).toBe("online");
    expect(rt.state.you).toEqual(ana);
    expect(rt.state.messages.map((m) => m.text)).toEqual(["hi"]);
  });

  it("derives ws url from the bundle origin", () => {
    expect(defaultServerUrl("https://parrot.example/v1/parrot.js")).toBe(
      "wss://parrot.example/ws",
    );
    expect(defaultServerUrl("http://localhost:8787/parrot.js")).toBe(
      "ws://localhost:8787/ws",
    );
    expect(defaultServerUrl("wss://x.example/a")).toBe("wss://x.example/ws");
    rt.setToken(token({ room: "a b" }));
    expect(last().url).toBe(
      "wss://parrot.example/ws?tenant=https%3A%2F%2Fhost.example&room=a+b",
    );
    rt.setToken(token({ room: "c" }), "http://localhost:8787");
    expect(last().url).toBe(
      "ws://localhost:8787/ws?tenant=https%3A%2F%2Fhost.example&room=c",
    );
  });

  it("waits for a new token after token_expired", async () => {
    await online();
    const expiring = vi.fn();
    rt.on("token-expiring", expiring);
    last().receive({ type: "error", code: "token_expired", message: "x" });
    last().serverClose(4002);
    expect(rt.state.status).toBe("needs-token");
    expect(expiring).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(FakeWs.instances).toHaveLength(1);
    expect(expiring).toHaveBeenCalledTimes(1);
    rt.setToken(token());
    expect(FakeWs.instances).toHaveLength(2);
    expect(rt.state.status).toBe("connecting");
  });

  it("refreshes auth on the open socket", async () => {
    await online();
    const expiring = vi.fn();
    rt.on("token-expiring", expiring);
    vi.advanceTimersByTime(239_000);
    expect(expiring).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000);
    expect(expiring).toHaveBeenCalledTimes(1);
    const fresh = token();
    rt.setToken(fresh);
    expect(FakeWs.instances).toHaveLength(1);
    expect(last().frames().at(-1)).toEqual({ type: "auth", token: fresh });
    expect(rt.state.status).toBe("online");
  });

  it("switching room clears messages and reconnects", async () => {
    rt.setToken(token());
    const first = last();
    first.open();
    first.receive(welcome([msg(bob, "old")]));
    expect(rt.state.messages).toHaveLength(1);
    rt.setToken(token({ room: "other" }));
    expect(first.closedWith).toBe(1000);
    expect(rt.state.messages).toEqual([]);
    expect(rt.state.you).toBeNull();
    expect(rt.state.status).toBe("connecting");
    expect(FakeWs.instances).toHaveLength(2);
    expect(last().url).toContain("room=other");
    // late frames from the old socket are ignored
    first.receive({ type: "message", message: msg(bob, "late") });
    expect(rt.state.messages).toEqual([]);
  });

  it("counts unread only while closed or hidden", async () => {
    await online();
    const id = Symbol("chat");
    const unread = vi.fn();
    rt.on("unread", unread);
    last().receive({ type: "message", message: msg(bob, "1") });
    expect(rt.state.unread).toBe(1);
    rt.setOpen(id, true);
    expect(rt.state.unread).toBe(0);
    expect(unread).toHaveBeenLastCalledWith(0);
    const m2 = msg(bob, "2");
    last().receive({ type: "message", message: m2 });
    expect(rt.state.unread).toBe(0);
    vi.advanceTimersByTime(299);
    expect(
      last()
        .frames()
        .filter((f) => f.type === "read"),
    ).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(
      last()
        .frames()
        .filter((f) => f.type === "read"),
    ).toEqual([{ type: "read", upTo: m2.id }]);
    expect(rt.state.lastReadId).toBe(m2.id);

    doc.setVisibility("hidden");
    last().receive({ type: "message", message: msg(bob, "3") });
    expect(rt.state.unread).toBe(1);
    doc.setVisibility("visible");
    expect(rt.state.unread).toBe(0);

    rt.setOpen(id, false);
    last().receive({ type: "message", message: msg(bob, "4") });
    last().receive({ type: "message", message: msg(ana, "mine") });
    expect(rt.state.unread).toBe(1);
  });

  it("backs off and reports unavailable after three failures", () => {
    expect(backoffDelay(0, () => 0)).toBe(400);
    expect(backoffDelay(0, () => 1)).toBe(600);
    expect(backoffDelay(10, () => 1)).toBe(10_000);
    rt.setToken(token());
    last().fail();
    expect(rt.state.status).toBe("offline");
    vi.advanceTimersByTime(499);
    expect(FakeWs.instances).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeWs.instances).toHaveLength(2);
    last().fail();
    expect(rt.state.status).toBe("offline");
    vi.advanceTimersByTime(1_000);
    expect(FakeWs.instances).toHaveLength(3);
    last().fail();
    expect(rt.state.status).toBe("unavailable");
    vi.advanceTimersByTime(2_000);
    expect(FakeWs.instances).toHaveLength(4);
    expect(rt.state.status).toBe("unavailable");
    last().open();
    last().receive(welcome());
    expect(rt.state.status).toBe("online");
  });

  it("replaces the optimistic message with the echo", async () => {
    await online();
    expect(rt.send("   ")).toEqual({ ok: false, code: "empty" });
    expect(rt.send("x".repeat(501))).toEqual({ ok: false, code: "too_long" });
    expect(rt.send(" hi ")).toEqual({ ok: true });
    const frame = last().frames().at(-1)!;
    expect(frame).toMatchObject({ type: "message", text: "hi" });
    const clientId = frame.clientId as string;
    expect(rt.state.messages).toHaveLength(1);
    expect(rt.state.messages[0]).toMatchObject({
      text: "hi",
      clientId,
      pending: true,
    });
    const echo = msg(ana, "hi", clientId);
    last().receive({ type: "message", message: echo });
    expect(rt.state.messages).toEqual([echo]);

    rt.send("again");
    last().receive({ type: "error", code: "rate_limited", message: "slow" });
    expect(rt.state.messages[1]).toMatchObject({
      text: "again",
      failed: true,
    });
    expect(rt.state.messages[1]!.pending).toBeUndefined();
    expect(rt.state.error).toBe("rate_limited");
  });
});

describe("runtime never throws into the host", () => {
  it("reports unavailable for a bad server URL", () => {
    const errors = vi.fn();
    rt.on("error", errors);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => rt.setToken(token(), "ftp://x.example")).not.toThrow();
    expect(rt.state.status).toBe("unavailable");
    expect(() => rt.setToken(token(), "garbage")).not.toThrow();
    expect(rt.state.status).toBe("unavailable");
    expect(FakeWs.instances).toHaveLength(0);
    expect(errors).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    rt.setToken(token());
    expect(rt.state.status).toBe("connecting");
  });

  it("retries when the WebSocket constructor throws", () => {
    let calls = 0;
    const Flaky = class extends FakeWs {
      constructor(url: string) {
        if (++calls === 1) throw new SyntaxError("bad url");
        super(url);
      }
    };
    rt = make({ WebSocket: Flaky });
    expect(() => rt.setToken(token())).not.toThrow();
    expect(rt.state.status).toBe("offline");
    vi.advanceTimersByTime(500);
    expect(FakeWs.instances).toHaveLength(1);
    last().open();
    last().receive(welcome());
    expect(rt.state.status).toBe("online");
  });

  it("stops at unavailable on a SecurityError", () => {
    const Blocked = class {
      constructor() {
        throw new DOMException("insecure", "SecurityError");
      }
    } as unknown as RuntimeDeps["WebSocket"];
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    rt = make({ WebSocket: Blocked });
    expect(() => rt.setToken(token())).not.toThrow();
    expect(rt.state.status).toBe("unavailable");
    expect(() => vi.advanceTimersByTime(60_000)).not.toThrow();
    warn.mockRestore();
  });

  it("sends no read before the new socket is authenticated", async () => {
    await online();
    last().receive({ type: "message", message: msg(bob, "1") });
    last().fail();
    vi.advanceTimersByTime(500);
    last().open();
    rt.setOpen(Symbol("chat"), true);
    vi.advanceTimersByTime(300);
    expect(
      last()
        .frames()
        .map((f) => f.type),
    ).toEqual(["auth"]);
    last().receive(welcome([msg(bob, "1")]));
    vi.advanceTimersByTime(300);
    expect(
      last()
        .frames()
        .map((f) => f.type),
    ).toEqual(["auth", "read"]);
  });

  it("makes ids without crypto.randomUUID", () => {
    const uuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    expect(randomId({ randomUUID: () => "a-b-c-d-e" })).toBe("a-b-c-d-e");
    const getRandomValues = <T extends ArrayBufferView | null>(a: T) => a;
    expect(randomId({ getRandomValues })).toMatch(uuid);
    expect(randomId(undefined)).toMatch(uuid);
  });
});

describe("runtime event details", () => {
  it("are plain snapshots, not the reactive state", async () => {
    const presence: User[][] = [];
    const ready: Array<{ you: User; users: User[] }> = [];
    rt.on("presence", (d) => presence.push(d as User[]));
    rt.on("ready", (d) => ready.push(d as { you: User; users: User[] }));
    await online();
    last().receive({ type: "joined", user: bob });
    for (const d of [...presence, ready[0]!.users, ready[0]!.you])
      expect(isProxy(d)).toBe(false);
    expect(() => structuredClone(presence.at(-1))).not.toThrow();
    presence.at(-1)!.length = 0;
    ready[0]!.users.push(bob, bob);
    expect(rt.state.users).toEqual([ana, bob]);
  });

  it("gives each listener its own copy", async () => {
    const a: User[][] = [];
    const b: User[][] = [];
    rt.on("presence", (d) => a.push(d as User[]));
    rt.on("presence", (d) => b.push(d as User[]));
    await online();
    a[0]!.pop();
    expect(b[0]).toEqual([ana]);
  });
});
