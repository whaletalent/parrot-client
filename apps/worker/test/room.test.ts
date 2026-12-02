import {
  runDurableObjectAlarm,
  runInDurableObject,
  SELF,
} from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { CLOSE, LIMITS } from "@parrot/protocol";
import type { RoomDO } from "../src/room";
import type { Attachment } from "../src/room";
import {
  countOf,
  join,
  open,
  ORIGIN,
  say,
  stubFor,
  token,
  uniqueRoom,
  upgrade,
} from "./helpers";

describe("GET /ws", () => {
  it("rejects an origin outside the tenant", async () => {
    expect((await upgrade("scrawl", "r", "https://evil.example")).status).toBe(
      403,
    );
    expect((await upgrade("scrawl", "r", null)).status).toBe(403);
  });
  it("rejects an unknown tenant", async () => {
    expect((await upgrade("ghost", "r")).status).toBe(403);
  });
  it("requires a websocket upgrade", async () => {
    const r = await SELF.fetch("https://parrot.test/ws?tenant=scrawl&room=r", {
      headers: { Origin: ORIGIN },
    });
    expect(r.status).toBe(426);
  });
  it("rejects a missing or oversized room", async () => {
    expect((await upgrade("scrawl", "")).status).toBe(400);
    expect(
      (await upgrade("scrawl", "x".repeat(LIMITS.roomMax + 1))).status,
    ).toBe(400);
  });
});

describe("RoomDO handshake", () => {
  it("closes with 4004 when no auth arrives", async () => {
    const room = uniqueRoom();
    const c = await open("scrawl", room);
    const stub = stubFor("scrawl", room);
    // Not yet due: the alarm leaves the socket alone.
    await runDurableObjectAlarm(stub);
    await runInDurableObject(stub, (_i: RoomDO, state) => {
      expect(state.getWebSockets()).toHaveLength(1);
    });
    // Advance: backdate the socket past the auth deadline, then fire the alarm.
    await runInDurableObject(stub, async (_i: RoomDO, state) => {
      for (const ws of state.getWebSockets()) {
        const a = ws.deserializeAttachment() as Attachment;
        ws.serializeAttachment({
          ...a,
          openedAt: a.openedAt - LIMITS.authTimeoutMs - 1,
        });
      }
      expect(await state.storage.getAlarm()).not.toBeNull();
    });
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    expect((await c.closed).code).toBe(CLOSE.authTimeout);
  });
  it("welcome carries history and users", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a", nick: "Ana" });
    expect(a.welcome.you).toEqual({ id: "a", nick: "Ana", color: "#aabbcc" });
    expect(a.welcome.history).toEqual([]);
    const sent = await say(a, "hello");
    const b = await join(room, { sub: "b", nick: "Bea" });
    expect(b.welcome.users.map((u) => u.id).sort()).toEqual(["a", "b"]);
    expect(b.welcome.history).toEqual([
      {
        id: sent.id,
        user: { id: "a", nick: "Ana", color: "#aabbcc" },
        text: "hello",
        ts: sent.ts,
      },
    ]);
    expect((await a.next("joined")).user.id).toBe("b");
  });
  it("rejects a token for another room with 4005", async () => {
    const room = uniqueRoom();
    const c = await open("scrawl", room);
    c.send({ type: "auth", token: await token({ room: "elsewhere" }) });
    expect((await c.closed).code).toBe(CLOSE.wrongRoom);
  });
  it("rejects a token from another tenant with 4001", async () => {
    const room = uniqueRoom();
    const c = await open("scrawl", room);
    c.send({
      type: "auth",
      token: await token({ tenant: "playground", room }),
    });
    expect((await c.next("error")).code).toBe("auth_failed");
    expect((await c.closed).code).toBe(CLOSE.authFailed);
  });
  it("reports an expired token with 4002", async () => {
    const room = uniqueRoom();
    const c = await open("scrawl", room);
    c.send({
      type: "auth",
      token: await token({ room, exp: Math.floor(Date.now() / 1000) - 60 }),
    });
    expect((await c.next("error")).code).toBe("token_expired");
    expect((await c.closed).code).toBe(CLOSE.tokenExpired);
  });
  it("closes with 4001 when the first message is not auth", async () => {
    const room = uniqueRoom();
    const c = await open("scrawl", room);
    c.send({ type: "message", text: "hi", clientId: "c1" });
    expect((await c.next("error")).code).toBe("auth_failed");
    expect((await c.closed).code).toBe(CLOSE.authFailed);
  });
  it("accepts re-auth with the same sub and room without a broadcast", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    const b = await join(room, { sub: "b" });
    await a.next("joined");
    b.send({ type: "auth", token: await token({ room, sub: "b" }) });
    await say(b, "still here");
    expect(await countOf(a, "joined")).toBe(1); // only b's original join
    expect(await countOf(b, "welcome")).toBe(1); // no second welcome
  });
  it("rejects re-auth with a different sub with 4003", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    const b = await join(room, { sub: "b" });
    await a.next("joined");
    b.send({ type: "auth", token: await token({ room, sub: "mallory" }) });
    expect((await b.closed).code).toBe(CLOSE.identityChanged);
    expect((await a.next("left")).userId).toBe("b");
  });
});

describe("RoomDO presence", () => {
  it("one presence entry per sub across sockets", async () => {
    const room = uniqueRoom();
    const watcher = await join(room, { sub: "w" });
    const tab1 = await join(room, { sub: "u" });
    expect((await watcher.next("joined")).user.id).toBe("u");
    const tab2 = await join(room, { sub: "u" });
    expect(tab2.welcome.users.map((u) => u.id).sort()).toEqual(["u", "w"]);
    expect(await countOf(watcher, "joined")).toBe(1); // tab2 adds no entry
    tab1.ws.close(1000, "bye");
    await say(watcher, "ping");
    expect(await countOf(watcher, "left")).toBe(0);
    tab2.ws.close(1000, "bye");
    expect((await watcher.next("left")).userId).toBe("u");
  });
});

describe("RoomDO messages", () => {
  it("broadcasts a message with id, ts and the sender's clientId", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    const b = await join(room, { sub: "b" });
    a.send({ type: "message", text: "  hi there  ", clientId: "c-1" });
    const got = (await b.next("message")).message;
    expect(got).toMatchObject({
      text: "hi there",
      clientId: "c-1",
      user: { id: "a" },
    });
    expect(typeof got.id).toBe("string");
    expect(Math.abs(got.ts - Date.now())).toBeLessThan(5000);
    const second = await say(a, "again");
    expect(second.id > got.id).toBe(true);
  });
  it("rejects empty and too long text", async () => {
    const room = uniqueRoom();
    const a = await join(room);
    a.send({ type: "message", text: "   ", clientId: "c" });
    expect((await a.next("error")).code).toBe("empty");
    a.send({
      type: "message",
      text: "x".repeat(LIMITS.messageMax + 1),
      clientId: "c",
    });
    expect((await a.next("error")).code).toBe("too_long");
  });
  it("rejects malformed and oversized frames with bad_message", async () => {
    const room = uniqueRoom();
    const a = await join(room);
    a.send("not json");
    expect((await a.next("error")).code).toBe("bad_message");
    a.send({
      type: "message",
      text: "hi",
      clientId: "c",
      pad: "x".repeat(4096),
    });
    expect((await a.next("error")).code).toBe("bad_message");
    // Still usable afterwards.
    await say(a, "fine");
  });
  it("rate limits the sixth message within five seconds", async () => {
    const room = uniqueRoom();
    const a = await join(room);
    for (let i = 0; i < LIMITS.rateMax; i++) await say(a, `m${i}`);
    a.send({ type: "message", text: "one too many", clientId: "c6" });
    expect((await a.next("error")).code).toBe("rate_limited");
    expect(
      a.seen.some((m) => m.type === "message" && m.message.clientId === "c6"),
    ).toBe(false);
  });
  it("keeps only the newest 50 messages", async () => {
    const room = uniqueRoom();
    const stub = stubFor("scrawl", room);
    await runInDurableObject(stub, (instance: RoomDO) => {
      for (let i = 0; i < LIMITS.history + 5; i++)
        instance.store.append({
          id: `m${String(i).padStart(4, "0")}`,
          user: { id: "a", nick: "Ana", color: "#aabbcc" },
          text: `t${i}`,
          ts: i,
        });
    });
    const c = await join(room, { sub: "b" });
    expect(c.welcome.history).toHaveLength(LIMITS.history);
    expect(c.welcome.history[0]!.text).toBe("t5");
    expect(c.welcome.history.at(-1)!.text).toBe(`t${LIMITS.history + 4}`);
  });
  it("isolates rooms and tenants", async () => {
    const room = uniqueRoom();
    const s = await join(room, { tenant: "scrawl" });
    await say(s, "scrawl only");
    const p = await join(room, { tenant: "playground" });
    expect(p.welcome.history).toEqual([]);
    await say(p, "playground only");
    const other = await join(`${room}-2`, { tenant: "scrawl" });
    expect(other.welcome.history).toEqual([]);
    const s2 = await join(room, { tenant: "scrawl", sub: "u2" });
    expect(s2.welcome.history.map((m) => m.text)).toEqual(["scrawl only"]);
  });
  it("unread counts messages after the read mark", async () => {
    const room = uniqueRoom();
    const a = await join(room, { sub: "a" });
    const m1 = await say(a, "one");
    await say(a, "two");
    await say(a, "three");
    const b = await join(room, { sub: "b" });
    expect(b.welcome.unread).toBe(3);
    b.send({ type: "read", upTo: m1.id });
    await say(b, "mine"); // own messages never count as unread
    const b2 = await join(room, { sub: "b" });
    expect(b2.welcome.unread).toBe(2);
    expect((await join(room, { sub: "a" })).welcome.unread).toBe(1);
  });
});
