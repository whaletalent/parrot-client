import { LIMITS } from "./limits";

export type ParrotClaims = {
  iss: string;
  sub: string;
  room: string;
  nick: string;
  color: string;
  lang?: "en" | "pt-BR";
  iat: number;
  exp: number;
};

const CHANNEL = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const COLOR_RE = new RegExp(
  `^(?:#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6}|rgb\\(${CHANNEL}, ?${CHANNEL}, ?${CHANNEL}\\)|hsl\\(\\d{1,3}(?:\\.\\d+)?, ?\\d{1,3}(?:\\.\\d+)?%, ?\\d{1,3}(?:\\.\\d+)?%\\))$`,
);

const nonEmpty = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.length > 0 && v.length <= max;
const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

export function validateClaims(payload: unknown): ParrotClaims | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload))
    return null;
  const p = payload as Record<string, unknown>;
  if (!nonEmpty(p.iss, 256) || !nonEmpty(p.sub, 128)) return null;
  if (!nonEmpty(p.room, LIMITS.roomMax) || !nonEmpty(p.nick, LIMITS.nickMax))
    return null;
  if (
    typeof p.color !== "string" ||
    p.color.length > 64 ||
    !COLOR_RE.test(p.color)
  )
    return null;
  if (p.lang !== undefined && p.lang !== "en" && p.lang !== "pt-BR")
    return null;
  if (!isNum(p.iat) || !isNum(p.exp)) return null;
  if (p.exp <= p.iat || p.exp - p.iat > LIMITS.tokenMaxTtlS) return null;
  const claims: ParrotClaims = {
    iss: p.iss,
    sub: p.sub,
    room: p.room,
    nick: p.nick,
    color: p.color,
    iat: p.iat,
    exp: p.exp,
  };
  if (p.lang !== undefined) claims.lang = p.lang;
  return claims;
}

/** Reads the payload without verifying the signature. Browser use only (iss/room/exp). */
export function decodeClaimsUnverified(token: string): ParrotClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(
      b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), "="),
    );
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return validateClaims(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
