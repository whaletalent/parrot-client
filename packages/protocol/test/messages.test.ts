import { describe, expect, it } from "vitest";
import { checkText, parseClient, parseServer } from "../src/index";

describe("parseClient", () => {
  it("accepts each client message type", () => {
    expect(parseClient(JSON.stringify({ type: "auth", token: "t" }))).toEqual({
      type: "auth",
      token: "t",
    });
    expect(
      parseClient(
        JSON.stringify({ type: "message", text: "hi", clientId: "c1" }),
      ),
    ).toEqual({ type: "message", text: "hi", clientId: "c1" });
    expect(parseClient(JSON.stringify({ type: "read", upTo: "m1" }))).toEqual({
      type: "read",
      upTo: "m1",
    });
  });

  it("rejects unknown types, malformed JSON and missing fields", () => {
    expect(parseClient(JSON.stringify({ type: "nope" }))).toBeNull();
    expect(parseClient("{not json")).toBeNull();
    expect(parseClient("null")).toBeNull();
    expect(parseClient("[]")).toBeNull();
    expect(parseClient(JSON.stringify({ type: "auth" }))).toBeNull();
    expect(
      parseClient(JSON.stringify({ type: "message", text: "hi" })),
    ).toBeNull();
    expect(parseClient(JSON.stringify({ type: "read" }))).toBeNull();
  });

  it("rejects a non-string token", () => {
    expect(parseClient(JSON.stringify({ type: "auth", token: 5 }))).toBeNull();
  });
});

describe("parseServer", () => {
  const user = { id: "u1", nick: "Ana", color: "#e4572e" };
  it("accepts each server message type", () => {
    const msgs = [
      { type: "welcome", you: user, users: [user], history: [], unread: 0 },
      { type: "joined", user },
      { type: "left", userId: "u1" },
      { type: "message", message: { id: "m1", user, text: "hi", ts: 1 } },
      { type: "error", code: "rate_limited", message: "slow down" },
    ];
    for (const m of msgs) expect(parseServer(JSON.stringify(m))).toEqual(m);
  });

  it("rejects garbage", () => {
    expect(parseServer("nope")).toBeNull();
    expect(parseServer(JSON.stringify({ type: "x" }))).toBeNull();
    expect(parseServer(JSON.stringify({ type: "joined" }))).toBeNull();
    expect(
      parseServer(JSON.stringify({ type: "error", code: "zzz", message: "m" })),
    ).toBeNull();
  });
});

describe("checkText", () => {
  it("rejects blank text", () => {
    expect(checkText("  ")).toEqual({ ok: false, code: "empty" });
  });
  it("enforces the 500 limit", () => {
    expect(checkText("a".repeat(501))).toEqual({ ok: false, code: "too_long" });
    expect(checkText("a".repeat(500))).toEqual({
      ok: true,
      text: "a".repeat(500),
    });
  });
  it("counts length in UTF-16 units like the client", () => {
    expect(checkText("😀".repeat(250)).ok).toBe(true);
    expect(checkText("😀".repeat(251))).toEqual({
      ok: false,
      code: "too_long",
    });
  });
  it("trims and rejects non-strings", () => {
    expect(checkText("  hi ")).toEqual({ ok: true, text: "hi" });
    expect(checkText(5)).toEqual({ ok: false, code: "bad_message" });
    expect(checkText(undefined)).toEqual({ ok: false, code: "bad_message" });
  });
});
