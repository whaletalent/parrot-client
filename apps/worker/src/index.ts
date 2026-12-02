export { RoomDO } from "./room";
export type { Env, Tenant } from "./tenants";

export default {
  async fetch(req: Request): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (req.method === "GET" && pathname === "/health")
      return new Response("ok", { status: 200 });
    return new Response("not found", { status: 404 });
  },
};
