import { SELF } from "cloudflare:test";
import { jwtVerify } from "jose";
import { describe, expect, it } from "vitest";
import { validateClaims } from "@parrot/protocol";
import { demoToken } from "../src/demo-token";
import type { Env } from "../src/tenants";
import { ORIGIN } from "./helpers";

let n = 0;
const post = (o: { ip?: string; origin?: string | null } = {}) => {
  const headers: Record<string, string> = {
    "CF-Connecting-IP": o.ip ?? `203.0.113.${(n++ % 250) + 1}`,
  };
  const origin = o.origin === undefined ? ORIGIN : o.origin;
  if (origin) headers.Origin = origin;
  return SELF.fetch("https://parrot.test/demo/token", {
    method: "POST",
    headers,
  });
};

describe("POST /demo/token", () => {
  it("issues a 120 s token that verifies against the playground tenant", async () => {
    const res = await post();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { token: string; room: string };
    expect(body.room).toMatch(/^playground-[123]$/);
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

  it("gives each call a fresh sub and spreads rooms over 1..3", async () => {
    const subs = new Set<string>();
    const rooms = new Set<string>();
    for (let i = 0; i < 8; i++) {
      const b = (await (await post()).json()) as {
        token: string;
        room: string;
      };
      rooms.add(b.room);
      const p = JSON.parse(atob(b.token.split(".")[1]!));
      subs.add(p.sub);
    }
    expect(subs.size).toBe(8);
    expect(rooms.size).toBeGreaterThan(1);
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
