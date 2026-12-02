import { errors, jwtVerify } from "jose";
import { validateClaims, type ParrotClaims } from "@parrot/protocol";
import type { Tenant } from "./tenants";

export type VerifyResult =
  | { ok: true; claims: ParrotClaims }
  | { ok: false; code: "auth_failed" | "token_expired" };

export async function verifyToken(
  token: string,
  tenant: Tenant,
): Promise<VerifyResult> {
  try {
    const { payload } = await jwtVerify(token, tenant.secret, {
      algorithms: ["HS256"],
      issuer: tenant.id,
      clockTolerance: 5,
    });
    const claims = validateClaims(payload);
    return claims ? { ok: true, claims } : { ok: false, code: "auth_failed" };
  } catch (e) {
    if (e instanceof errors.JWTExpired)
      return { ok: false, code: "token_expired" };
    return { ok: false, code: "auth_failed" };
  }
}
