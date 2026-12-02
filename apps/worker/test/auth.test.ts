import { SignJWT } from "jose";
import { describe, expect, it, vi } from "vitest";
import { env } from "cloudflare:workers";
import { verifyToken } from "../src/auth";
import {
  loadTenants,
  originAllowed,
  type Env,
  type Tenant,
} from "../src/tenants";

const enc = (s: string) => new TextEncoder().encode(s);
const tenant: Tenant = {
  id: "scrawl",
  origins: ["https://whaletalent.github.io"],
  secret: enc("test-scrawl-secret"),
};
const now = () => Math.floor(Date.now() / 1000);
const base = () => ({
  sub: "u1",
  room: "lobby",
  nick: "Ana",
  color: "#aabbcc",
});

async function sign(
  claims: Record<string, unknown>,
  o: { secret?: Uint8Array; iss?: string; iat?: number; exp?: number } = {},
) {
  const iat = o.iat ?? now();
  return new SignJWT({ ...base(), ...claims })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(o.iss ?? "scrawl")
    .setIssuedAt(iat)
    .setExpirationTime(o.exp ?? iat + 120)
    .sign(o.secret ?? tenant.secret);
}

describe("verifyToken", () => {
  it("accepts a valid token", async () => {
    const r = await verifyToken(await sign({}), tenant);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.claims).toMatchObject({ iss: "scrawl", room: "lobby" });
  });
  it("rejects a wrong secret", async () => {
    const t = await sign({}, { secret: enc("other") });
    expect(await verifyToken(t, tenant)).toEqual({
      ok: false,
      code: "auth_failed",
    });
  });
  it("rejects another tenant's iss", async () => {
    const t = await sign({}, { iss: "playground" });
    expect(await verifyToken(t, tenant)).toEqual({
      ok: false,
      code: "auth_failed",
    });
  });
  it("reports expired tokens", async () => {
    const iat = now() - 1000;
    const t = await sign({}, { iat, exp: iat + 60 });
    expect(await verifyToken(t, tenant)).toEqual({
      ok: false,
      code: "token_expired",
    });
  });
  it("rejects claims failing validateClaims", async () => {
    const t = await sign({ color: "not-a-color" });
    expect(await verifyToken(t, tenant)).toEqual({
      ok: false,
      code: "auth_failed",
    });
  });
  it("rejects garbage", async () => {
    expect(await verifyToken("nope", tenant)).toEqual({
      ok: false,
      code: "auth_failed",
    });
  });
});

describe("originAllowed", () => {
  it("matches exactly", () => {
    expect(originAllowed(tenant, "https://whaletalent.github.io")).toBe(true);
    expect(originAllowed(tenant, "https://whaletalent.github.io/")).toBe(false);
    expect(originAllowed(tenant, "http://whaletalent.github.io")).toBe(false);
    expect(originAllowed(tenant, "https://evil.example")).toBe(false);
    expect(originAllowed(tenant, null)).toBe(false);
  });
});

describe("loadTenants", () => {
  it("loads tenants with secrets, playground uses DEMO_SECRET", () => {
    const e = {
      TENANTS: JSON.stringify({
        scrawl: { origins: ["https://a.example"] },
        playground: { origins: ["https://b.example"] },
      }),
      DEMO_SECRET: "demo",
      TENANT_SECRET_SCRAWL: "s",
    } as unknown as Env;
    const m = loadTenants(e);
    expect([...m.keys()]).toEqual(["scrawl", "playground"]);
    expect(m.get("playground")?.secret).toEqual(enc("demo"));
    expect(m.get("scrawl")?.origins).toEqual(["https://a.example"]);
  });
  it("skips a tenant without a secret and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const e = {
      TENANTS: JSON.stringify({
        scrawl: { origins: [] },
        ghost: { origins: [] },
      }),
      DEMO_SECRET: "demo",
      TENANT_SECRET_SCRAWL: "s",
    } as unknown as Env;
    const m = loadTenants(e);
    expect([...m.keys()]).toEqual(["scrawl"]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it("loads from the test bindings", () => {
    expect(loadTenants(env as unknown as Env).has("scrawl")).toBe(true);
  });
});
