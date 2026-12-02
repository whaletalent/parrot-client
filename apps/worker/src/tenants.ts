export type Tenant = { id: string; origins: string[]; secret: Uint8Array };

export type Env = {
  ROOMS: DurableObjectNamespace;
  CDN: R2Bucket;
  TENANTS: string;
  DEMO_SECRET: string;
  [k: `TENANT_SECRET_${string}`]: string;
};

export function loadTenants(env: Env): Map<string, Tenant> {
  const out = new Map<string, Tenant>();
  let raw: Record<string, { origins?: unknown }>;
  try {
    raw = JSON.parse(env.TENANTS);
  } catch {
    console.warn("TENANTS is not valid JSON");
    return out;
  }
  for (const [id, cfg] of Object.entries(raw)) {
    const secret =
      id === "playground"
        ? env.DEMO_SECRET
        : (env as Record<string, unknown>)[`TENANT_SECRET_${id.toUpperCase()}`];
    if (typeof secret !== "string" || secret.length === 0) {
      console.warn(`tenant "${id}" has no secret; skipping`);
      continue;
    }
    const origins = Array.isArray(cfg?.origins)
      ? cfg.origins.filter((o): o is string => typeof o === "string")
      : [];
    out.set(id, { id, origins, secret: new TextEncoder().encode(secret) });
  }
  return out;
}

export function originAllowed(tenant: Tenant, origin: string | null): boolean {
  return origin !== null && tenant.origins.includes(origin);
}
