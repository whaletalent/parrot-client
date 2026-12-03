export type Tenant = { id: string; origins: string[]; secret: Uint8Array };

export type Env = {
  ROOMS: DurableObjectNamespace;
  ASSETS: Fetcher;
  TENANTS: string;
  DEMO_SECRET: string;
  DEMO_LIMIT: { limit(o: { key: string }): Promise<{ success: boolean }> };
  [k: `TENANT_SECRET_${string}`]: string;
};

const TENANT_ID_RE = /^[a-z0-9_]+$/;

export function loadTenants(env: Env): Map<string, Tenant> {
  const out = new Map<string, Tenant>();
  let raw: unknown;
  try {
    raw = JSON.parse(env.TENANTS);
  } catch {
    console.warn("TENANTS is not valid JSON");
    return out;
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    console.warn("TENANTS must be a JSON object");
    return out;
  }
  for (const [id, cfg] of Object.entries(
    raw as Record<string, { origins?: unknown } | null>,
  )) {
    if (!TENANT_ID_RE.test(id)) {
      console.warn(`tenant id "${id}" is not [a-z0-9_]+; skipping`);
      continue;
    }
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
