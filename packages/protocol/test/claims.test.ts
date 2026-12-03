import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { decodeClaimsUnverified, validateClaims } from "../src/index";

const base = {
  iss: "https://host.example",
  sub: "u1",
  room: "lobby",
  nick: "Ana",
  color: "#e4572e",
  iat: 1000,
  exp: 1300,
};

describe("validateClaims", () => {
  it("accepts valid claims", () => {
    expect(validateClaims(base)).toEqual(base);
    expect(validateClaims({ ...base, lang: "pt-BR" })?.lang).toBe("pt-BR");
  });
  it("rejects ttl over 300s", () => {
    expect(validateClaims({ ...base, exp: 1301 })).toBeNull();
  });
  it("rejects long nick and room", () => {
    expect(validateClaims({ ...base, nick: "a".repeat(41) })).toBeNull();
    expect(validateClaims({ ...base, room: "a".repeat(65) })).toBeNull();
    expect(validateClaims({ ...base, nick: "a".repeat(40) })).not.toBeNull();
    expect(validateClaims({ ...base, room: "a".repeat(64) })).not.toBeNull();
  });
  it("validates colours strictly", () => {
    expect(
      validateClaims({ ...base, color: "red;background:url(x)" }),
    ).toBeNull();
    for (const c of [
      "#abc",
      "#e4572e",
      "rgb(0, 255, 10)",
      "hsl(120, 50%, 40%)",
    ]) {
      expect(validateClaims({ ...base, color: c })).not.toBeNull();
    }
    for (const c of [
      "red",
      "#abcd",
      "rgb(256, 0, 0)",
      "rgb(1,2,3);",
      "url(x)",
      "hsl(1, 2, 3)",
      "#12345g",
    ]) {
      expect(validateClaims({ ...base, color: c })).toBeNull();
    }
  });
  it("rejects bad shapes", () => {
    expect(validateClaims(null)).toBeNull();
    expect(validateClaims("x")).toBeNull();
    expect(validateClaims({ ...base, sub: "" })).toBeNull();
    expect(validateClaims({ ...base, iat: "1" })).toBeNull();
    expect(validateClaims({ ...base, lang: "fr" })).toBeNull();
    expect(validateClaims({ ...base, exp: 900 })).toBeNull();
  });
});

describe("decodeClaimsUnverified", () => {
  it("round-trips a jose-signed token", async () => {
    const token = await new SignJWT({
      room: base.room,
      nick: base.nick,
      color: base.color,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer(base.iss)
      .setSubject(base.sub)
      .setIssuedAt(base.iat)
      .setExpirationTime(base.exp)
      .sign(new TextEncoder().encode("secret-secret-secret-secret-secret"));
    expect(decodeClaimsUnverified(token)).toEqual(base);
  });
  it("returns null for junk", () => {
    expect(decodeClaimsUnverified("not.a.token")).toBeNull();
    expect(decodeClaimsUnverified("")).toBeNull();
  });
});
