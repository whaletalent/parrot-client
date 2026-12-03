import { LIMITS } from "@parrot/protocol";
import { cdn } from "./cdn";
import { demoToken } from "./demo-token";
import { loadTenants, originAllowed, type Env } from "./tenants";

export { RoomDO } from "./room";
export type { Env, Tenant } from "./tenants";

/** `GET /ws?tenant=&room=`: checks the upgrade, tenant and origin, then hands off to the room's DO. */
function connectRoom(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.headers.get("Upgrade")?.toLowerCase() !== "websocket")
    return Promise.resolve(
      new Response("expected a websocket upgrade", { status: 426 }),
    );
  const tenant = loadTenants(env).get(url.searchParams.get("tenant") ?? "");
  if (!tenant || !originAllowed(tenant, req.headers.get("Origin")))
    return Promise.resolve(new Response("forbidden", { status: 403 }));
  const room = url.searchParams.get("room") ?? "";
  if (room.length === 0 || room.length > LIMITS.roomMax)
    return Promise.resolve(new Response("bad room", { status: 400 }));
  // Tenant ids cannot contain ":", so "<tenant>:<room>" is unambiguous.
  const stub = env.ROOMS.get(env.ROOMS.idFromName(`${tenant.id}:${room}`));
  return stub.fetch(req);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/health")
      return new Response("ok", { status: 200 });
    if (req.method === "GET" && url.pathname === "/ws")
      return connectRoom(req, env, url);
    if (url.pathname === "/demo/token") return demoToken(req, env);
    if (/^\/v\d/.test(url.pathname)) return cdn(req, env, url);
    return new Response("not found", { status: 404 });
  },
};
