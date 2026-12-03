import {
  evictDurableObject,
  runDurableObjectAlarm,
  runInDurableObject,
} from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { CLOSE, LIMITS } from "@parrot/protocol";
import type { Attachment, RoomDO } from "../src/room";
import { countOf, join, say, stubFor, token, uniqueRoom } from "./helpers";

const DAY_MS = 24 * 60 * 60 * 1000;
const nowS = () => Math.floor(Date.now() / 1000);

/** The in-memory fields hibernation throws away, for white-box checks. */
type Internals = { sent: Map<string, number[]>; lastStamp: number };
const internals = (i: RoomDO) => i as unknown as Internals;

/** Rewrites every authed socket's `exp` (seconds), as if time had moved on. */
async function setExp(stub: DurableObjectStub, exp: number) {
  await runInDurableObject(stub, (_i: RoomDO, state) => {
    for (const ws of state.getWebSockets()) {
      const a = ws.deserializeAttachment() as Attachment;
      if (a.state === "authed") ws.serializeAttachment({ ...a, exp });
    }
  });
}

/** Polls until the room has seen every socket close (webSocketClose ran). */
async function untilAllClosed(stub: DurableObjectStub) {
  for (let i = 0; i < 50; i++) {
    const open = await runInDurableObject(stub, (_i: RoomDO, state) =>
      state
        .getWebSockets()
        .some(
          (ws) => (ws.deserializeAttachment() as Attachment).state !== "closed",
        ),
    );
    if (!open) return;
    await new Promise((r) => setTimeout(r, 20));
  }
  throw new Error("sockets never closed");
}

const alarmAt = (stub: DurableObjectStub) =>
  runInDurableObject(stub, (_i: RoomDO, state) => state.storage.getAlarm());

describe("RoomDO token expiry", () => {
  it("closes a socket at token exp without refresh", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const watcher = await join(room, { sub: "w", exp: nowS() + 240 });
    const exp = nowS() + 60;
    const c = await join(room, { sub: "u", exp });
    await watcher.next("joined");
    // The single alarm sits at the earliest token exp.
    expect(await alarmAt(stub)).toBe(exp * 1000);
    // Not yet due: nothing closes.
    await runDurableObjectAlarm(stub);
    await say(c, "still here");
    // Advance: u's token is now past its exp.
    await runInDurableObject(stub, (_i: RoomDO, state) => {
      for (const ws of state.getWebSockets()) {
        const a = ws.deserializeAttachment() as Attachment;
        if (a.user?.id === "u")
          ws.serializeAttachment({ ...a, exp: nowS() - 1 });
      }
    });
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    expect((await c.next("error")).code).toBe("token_expired");
    expect((await c.closed).code).toBe(CLOSE.tokenExpired);
    expect((await watcher.next("left")).userId).toBe("u");
    // The watcher's own token now drives the alarm.
    expect(await alarmAt(stub)).not.toBeNull();
  });

  it("a refreshed token keeps the socket open past the first exp", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const first = nowS() + 60;
    const c = await join(room, { sub: "u", exp: first });
    expect(await alarmAt(stub)).toBe(first * 1000);
    const second = nowS() + 240;
    c.send({
      type: "auth",
      token: await token({ room, sub: "u", exp: second }),
    });
    await say(c, "after refresh"); // the refresh was handled before this
    // The deadline moved to the refreshed exp, so the first exp no longer fires.
    expect(await alarmAt(stub)).toBe(second * 1000);
    // Advance to just past the first exp (still before the second): stays open.
    await runDurableObjectAlarm(stub);
    await say(c, "still open");
    expect(c.seen.some((m) => m.type === "error")).toBe(false);
  });

  it("expires a socket that sends after its exp, before the alarm runs", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const c = await join(room, { sub: "u" });
    await setExp(stub, nowS() - 1);
    c.send({ type: "message", text: "too late", clientId: "late" });
    expect((await c.next("error")).code).toBe("token_expired");
    expect((await c.closed).code).toBe(CLOSE.tokenExpired);
  });
});

describe("RoomDO hibernation", () => {
  it("presence survives hibernation", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const a = await join(room, { sub: "a" });
    const b = await join(room, { sub: "b" });
    await a.next("joined");
    await evictDurableObject(stub); // instance torn down, sockets hibernated
    const c = await join(room, { sub: "c" });
    expect(c.welcome.users.map((u) => u.id).sort()).toEqual(["a", "b", "c"]);
    expect((await a.next("joined")).user.id).toBe("c");
    b.ws.close(1000, "bye");
    expect((await a.next("left")).userId).toBe("b");
    expect((await c.next("left")).userId).toBe("b");
  });

  it("one presence entry per sub across sockets after a hibernation cycle", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const watcher = await join(room, { sub: "w" });
    const tab1 = await join(room, { sub: "u" });
    expect((await watcher.next("joined")).user.id).toBe("u");
    await evictDurableObject(stub);
    const tab2 = await join(room, { sub: "u" });
    expect(tab2.welcome.users.map((u) => u.id).sort()).toEqual(["u", "w"]);
    expect(await countOf(watcher, "joined")).toBe(1);
    await evictDurableObject(stub);
    tab1.ws.close(1000, "bye");
    await say(watcher, "ping");
    expect(await countOf(watcher, "left")).toBe(0);
    tab2.ws.close(1000, "bye");
    expect((await watcher.next("left")).userId).toBe("u");
  });

  it("token expiry still fires after hibernation", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const c = await join(room, { sub: "u" });
    await evictDurableObject(stub);
    await setExp(stub, nowS() - 1);
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    expect((await c.next("error")).code).toBe("token_expired");
    expect((await c.closed).code).toBe(CLOSE.tokenExpired);
  });

  it("the next message id after a wake is above the stored newest id", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const c = await join(room, { sub: "u" });
    // A stored id from the future (e.g. clock skew before the wake).
    const future = (Date.now() + 10_000_000).toString(36).padStart(9, "0");
    await runInDurableObject(stub, (i: RoomDO) => {
      i.store.append({
        id: future,
        user: { id: "u", nick: "Ana", color: "#aabbcc" },
        text: "from the future",
        ts: 0,
      });
      internals(i).lastStamp = 0; // what a wake leaves behind
    });
    const m = await say(c, "after wake");
    expect(m.id.length).toBe(future.length);
    expect(m.id > future).toBe(true);
  });
});

describe("RoomDO idle cleanup", () => {
  it("wipes history 24 h after last activity", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const a = await join(room, { sub: "a" });
    const m = await say(a, "remember me");
    a.send({ type: "read", upTo: m.id });
    await say(a, "second");
    a.ws.close(1000, "bye");
    await untilAllClosed(stub);
    const last = await runInDurableObject(stub, (i: RoomDO) =>
      i.store.lastActivity(),
    );
    expect(last).not.toBeNull();
    expect(await alarmAt(stub)).toBe(last! + DAY_MS);
    // Not yet due: history stays.
    await runDurableObjectAlarm(stub);
    expect(
      await runInDurableObject(stub, (i: RoomDO) => i.store.history().length),
    ).toBe(2);
    // Advance: the last activity is now over 24 h old.
    await runInDurableObject(stub, (i: RoomDO) =>
      i.store.touch(Date.now() - DAY_MS - 1),
    );
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    await runInDurableObject(stub, async (i: RoomDO, state) => {
      expect(i.store.history()).toEqual([]);
      expect(i.store.lastActivity()).toBeNull();
      expect(i.store.unreadFor("x")).toBe(0);
      expect(await state.storage.getAlarm()).toBeNull();
    });
    const b = await join(room, { sub: "b" });
    expect(b.welcome.history).toEqual([]);
  });

  it("does not wipe while someone is connected", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const a = await join(room, { sub: "a" });
    await say(a, "keep");
    await runInDurableObject(stub, (i: RoomDO) =>
      i.store.touch(Date.now() - DAY_MS - 1),
    );
    await runDurableObjectAlarm(stub);
    expect(
      await runInDurableObject(stub, (i: RoomDO) => i.store.history().length),
    ).toBe(1);
    // The alarm is the token exp, not an overdue wipe that would spin.
    expect(await alarmAt(stub)).toBeGreaterThan(Date.now());
  });
});

describe("RoomDO read marks", () => {
  it("rejects marks that are not a full-width id", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    for (const upTo of ["zzz", "0".repeat(10), "ABCDEFGHI"]) {
      a.send({ type: "read", upTo });
      expect((await a.next("error")).code).toBe("bad_message");
    }
  });

  it("ignores marks beyond the newest message", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    await say(a, "one");
    const b = await join(room, { sub: "b" });
    b.send({ type: "read", upTo: "zzzzzzzzz" });
    await say(b, "mine");
    await say(a, "two");
    expect((await join(room, { sub: "b" })).welcome.unread).toBe(2);
  });
});

describe("RoomDO rate-limit memory", () => {
  it("forgets a sub when it leaves and prunes empty windows", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const a = await join(room, { sub: "a" });
    const b = await join(room, { sub: "b" });
    await say(a, "hi");
    await runInDurableObject(stub, (i: RoomDO) => {
      expect(internals(i).sent.has("a")).toBe(true);
      // A stale window from long ago.
      internals(i).sent.set("ghost", [Date.now() - LIMITS.rateWindowMs - 1]);
    });
    await say(b, "hello");
    a.ws.close(1000, "bye");
    await b.next("left");
    await runInDurableObject(stub, (i: RoomDO) => {
      expect(internals(i).sent.has("ghost")).toBe(false);
      expect(internals(i).sent.has("a")).toBe(false);
      expect(internals(i).sent.has("b")).toBe(true);
    });
  });
});

describe("RoomDO idle clock", () => {
  it("restarts the 24 h idle clock when the last socket closes", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    const a = await join(room, { sub: "a" });
    await say(a, "hi");
    // Pretend the last activity was long ago, while the user stays connected.
    await runInDurableObject(stub, (i: RoomDO) =>
      i.store.touch(Date.now() - DAY_MS + 1000),
    );
    const before = Date.now();
    a.ws.close(1000, "bye");
    await untilAllClosed(stub);
    const last = await runInDurableObject(stub, (i: RoomDO) =>
      i.store.lastActivity(),
    );
    expect(last).toBeGreaterThanOrEqual(before);
    expect(await alarmAt(stub)).toBeGreaterThanOrEqual(before + DAY_MS);
  });
});
