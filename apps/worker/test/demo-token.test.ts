import { SELF } from "cloudflare:test";
import { decodeJwt, jwtVerify, SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { validateClaims } from "@parrot/protocol";
import { demoToken } from "../src/demo-token";
import type { Env } from "../src/tenants";
import { ORIGIN } from "./helpers";

let n = 0;
const post = (
  o: { ip?: string; origin?: string | null; body?: string } = {},
) => {
  const headers: Record<string, string> = {
    "CF-Connecting-IP": o.ip ?? `203.0.113.${(n++ % 250) + 1}`,
  };
  const origin = o.origin === undefined ? ORIGIN : o.origin;
  if (origin) headers.Origin = origin;
  if (o.body !== undefined) headers["Content-Type"] = "application/json";
  return SELF.fetch("https://parrot.test/demo/token", {
    method: "POST",
    headers,
    body: o.body,
  });
};
const DEMO_KEY = new TextEncoder().encode("test-demo-secret");
type Issued = { token: string; room: string };
const renew = async (token: string) =>
  (await (await post({ body: JSON.stringify({ token }) })).json()) as Issued;
/** A demo token signed by hand, so a test can set iat/exp in the past. */
const signDemo = (o: {
  sub: string;
  iat: number;
  key?: Uint8Array;
  iss?: string;
}) =>
  new SignJWT({
    sub: o.sub,
    room: "playground-1",
    nick: "Old Owl",
    color: "#1f5fa8",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(o.iss ?? "playground")
    .setIssuedAt(o.iat)
    .setExpirationTime(o.iat + 120)
    .sign(o.key ?? DEMO_KEY);

describe("POST /demo/token", () => {
  it("issues a 120 s token that verifies against the playground tenant", async () => {
    const res = await post();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { token: string; room: string };
    expect(body.room).toBe("playground-1");
    const { payload } = await jwtVerify(
      body.token,
      new TextEncoder().encode("test-demo-secret"),
      { issuer: "playground", algorithms: ["HS256"] },
    );
    expect(payload.exp! - payload.iat!).toBe(120);
    expect(payload.room).toBe(body.room);
    const claims = validateClaims(payload);
    expect(claims).not.toBeNull();
    expect(claims!.nick).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  });

  it("gives each call without a body a fresh sub in playground-1", async () => {
    const subs = new Set<string>();
    for (let i = 0; i < 8; i++) {
      const b = (await (await post()).json()) as Issued;
      expect(b.room).toBe("playground-1");
      expect(decodeJwt(b.token).room).toBe("playground-1");
      subs.add(decodeJwt(b.token).sub!);
    }
    expect(subs.size).toBe(8);
  });

  it("renews a previous token with the same sub, nick, colour and room", async () => {
    const first = (await (await post()).json()) as Issued;
    const a = decodeJwt(first.token);
    const next = await renew(first.token);
    const { payload: b } = await jwtVerify(next.token, DEMO_KEY, {
      issuer: "playground",
      algorithms: ["HS256"],
    });
    expect(next.room).toBe(a.room);
    expect(b).toMatchObject({
      sub: a.sub,
      nick: a.nick,
      color: a.color,
      room: a.room,
    });
    expect(b.exp! - b.iat!).toBe(120);
    expect(validateClaims(b)).not.toBeNull();
  });

  it("renews a token that expired less than 15 minutes ago", async () => {
    const now = Math.floor(Date.now() / 1000);
    const old = await signDemo({ sub: "recent", iat: now - 120 - 14 * 60 });
    const next = await renew(old);
    const p = decodeJwt(next.token);
    expect(p).toMatchObject({ sub: "recent", nick: "Old Owl" });
    expect(p.exp!).toBeGreaterThan(now);
  });

  it("mints a new identity when the previous token expired over 15 minutes ago", async () => {
    const now = Math.floor(Date.now() / 1000);
    const old = await signDemo({ sub: "stale", iat: now - 120 - 16 * 60 });
    const next = await renew(old);
    const p = decodeJwt(next.token);
    expect(p.sub).not.toBe("stale");
    expect(p.room).toBe("playground-1");
  });

  it("mints a new identity for a tampered, foreign or garbage hint", async () => {
    const now = Math.floor(Date.now() / 1000);
    const good = await signDemo({ sub: "victim", iat: now });
    const [h, , sig] = good.split(".");
    const forged = btoa(JSON.stringify({ ...decodeJwt(good), sub: "attacker" }))
      .replace(/=+$/, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const hints = [
      `${h}.${forged}.${sig}`,
      await signDemo({
        sub: "other-key",
        iat: now,
        key: new TextEncoder().encode("not-the-secret"),
      }),
      await signDemo({ sub: "other-iss", iat: now, iss: "scrawl" }),
      "garbage",
    ];
    for (const hint of hints) {
      const res = await post({ body: JSON.stringify({ token: hint }) });
      expect(res.status).toBe(200);
      const p = decodeJwt(((await res.json()) as Issued).token);
      expect(["attacker", "other-key", "other-iss"]).not.toContain(p.sub);
      expect(p.room).toBe("playground-1");
    }
  });

  it("ignores a body that is not JSON or has no token", async () => {
    for (const body of ["{not json", "[]", '{"token":42}', ""]) {
      const res = await post({ body });
      expect(res.status).toBe(200);
      expect(((await res.json()) as Issued).room).toBe("playground-1");
    }
  });

  it("answers 429 on the 11th call from one IP within a minute", async () => {
    const ip = "198.51.100.77";
    for (let i = 0; i < 10; i++) expect((await post({ ip })).status).toBe(200);
    expect((await post({ ip })).status).toBe(429);
    expect((await post({ ip: "198.51.100.78" })).status).toBe(200);
  });

  it("reflects an allowed Origin only", async () => {
    const ok = await post();
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
    expect(ok.headers.get("Vary")).toContain("Origin");
    const bad = await post({ origin: "https://evil.example" });
    expect(bad.headers.get("Access-Control-Allow-Origin")).toBeNull();
    const none = await post({ origin: null });
    expect(none.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("handles the preflight", async () => {
    const pre = (origin: string) =>
      SELF.fetch("https://parrot.test/demo/token", {
        method: "OPTIONS",
        headers: {
          Origin: origin,
          "Access-Control-Request-Method": "POST",
        },
      });
    const ok = await pre(ORIGIN);
    expect(ok.status).toBe(204);
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
    expect(ok.headers.get("Access-Control-Allow-Methods")).toContain("POST");
    const bad = await pre("https://evil.example");
    expect(bad.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("rejects other methods", async () => {
    const res = await SELF.fetch("https://parrot.test/demo/token");
    expect(res.status).toBe(405);
  });
});

describe("demoToken with injected deps", () => {
  const fakeEnv = (over: Record<string, unknown> = {}) =>
    ({
      TENANTS: JSON.stringify({ playground: { origins: [ORIGIN] } }),
      DEMO_SECRET: "s",
      ...over,
    }) as unknown as Env;
  const req = () =>
    new Request("https://parrot.test/demo/token", {
      method: "POST",
      headers: { Origin: ORIGIN, "CF-Connecting-IP": "1.2.3.4" },
    });

  it("answers 503 when the playground tenant has no secret", async () => {
    const res = await demoToken(req(), fakeEnv({ DEMO_SECRET: "" }), {
      limit: async () => ({ success: true }),
    });
    expect(res.status).toBe(503);
  });

  it("keys the limiter by CF-Connecting-IP and maps failure to 429", async () => {
    const keys: string[] = [];
    const res = await demoToken(req(), fakeEnv(), {
      limit: async ({ key }) => (keys.push(key), { success: false }),
    });
    expect(res.status).toBe(429);
    expect(keys).toEqual(["1.2.3.4"]);
  });
});
