import { jwtVerify, SignJWT } from "jose";
import { validateClaims } from "@parrot/protocol";
import { loadTenants, originAllowed, type Env, type Tenant } from "./tenants";

/** Anything with the Workers Rate Limiting binding's shape; lets tests inject a fake. */
export type Limiter = {
  limit(o: { key: string }): Promise<{ success: boolean }>;
};

const ADJECTIVES = [
  "Swift",
  "Bright",
  "Cheerful",
  "Clever",
  "Curious",
  "Gentle",
  "Jolly",
  "Lively",
  "Mellow",
  "Plucky",
  "Sunny",
  "Witty",
];
const BIRDS = [
  "Parrot",
  "Macaw",
  "Finch",
  "Heron",
  "Robin",
  "Falcon",
  "Toucan",
  "Wren",
  "Swallow",
  "Kingfisher",
  "Lark",
  "Owl",
];
// Eight hues that keep >= 4.5:1 contrast with white text.
const COLORS = [
  "#b3261e",
  "#a8470b",
  "#8a5a00",
  "#2e6b2e",
  "#006a6a",
  "#1f5fa8",
  "#5b4bb7",
  "#a02b78",
];
// Every new visitor lands in one shared room, so a second tab always meets the first.
const ROOM = "playground-1";
const TOKEN_TTL_S = 120;
/** How long after `exp` a previous demo token can still be renewed. */
const RENEW_GRACE_S = 15 * 60;

type Identity = { sub: string; room: string; nick: string; color: string };

const pick = <T>(xs: readonly T[]): T =>
  xs[crypto.getRandomValues(new Uint32Array(1))[0]! % xs.length]!;

function cors(tenant: Tenant, origin: string | null): Headers {
  const h = new Headers({ Vary: "Origin" });
  if (originAllowed(tenant, origin))
    h.set("Access-Control-Allow-Origin", origin!);
  return h;
}

/**
 * The identity of the previous demo token in the optional `{ token }` body, if
 * it is ours and expired no more than RENEW_GRACE_S ago. Anything else (no
 * body, bad JSON, a bad signature, a stale token) yields null: a new identity.
 */
async function previousIdentity(
  req: Request,
  tenant: Tenant,
): Promise<Identity | null> {
  try {
    const body: unknown = await req.json();
    const hint = (body as { token?: unknown } | null)?.token;
    if (typeof hint !== "string" || hint.length > 4096) return null;
    const { payload } = await jwtVerify(hint, tenant.secret, {
      algorithms: ["HS256"],
      issuer: tenant.id,
      clockTolerance: RENEW_GRACE_S,
    });
    const c = validateClaims(payload);
    return c
      ? { sub: c.sub, room: c.room, nick: c.nick, color: c.color }
      : null;
  } catch {
    return null;
  }
}

/** `POST /demo/token`: a short-lived playground token for the static landing site. */
export async function demoToken(
  req: Request,
  env: Env,
  limiter: Limiter = env.DEMO_LIMIT,
): Promise<Response> {
  const tenant = loadTenants(env).get("playground");
  if (!tenant) return new Response("demo unavailable", { status: 503 });
  const origin = req.headers.get("Origin");
  const headers = cors(tenant, origin);

  if (req.method === "OPTIONS") {
    if (originAllowed(tenant, origin)) {
      headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type");
      headers.set("Access-Control-Max-Age", "86400");
    }
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    headers.set("Allow", "POST, OPTIONS");
    return new Response("method not allowed", { status: 405, headers });
  }

  const key = req.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!(await limiter.limit({ key })).success)
    return new Response("rate limited", { status: 429, headers });

  const id = (await previousIdentity(req, tenant)) ?? {
    sub: crypto.randomUUID(),
    room: ROOM,
    nick: `${pick(ADJECTIVES)} ${pick(BIRDS)}`,
    color: pick(COLORS),
  };
  const room = id.room;
  const iat = Math.floor(Date.now() / 1000);
  const token = await new SignJWT(id)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(tenant.id)
    .setIssuedAt(iat)
    .setExpirationTime(iat + TOKEN_TTL_S)
    .sign(tenant.secret);
  headers.set("Cache-Control", "no-store");
  return Response.json({ token, room }, { headers });
}
