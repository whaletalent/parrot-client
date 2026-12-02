import type { Env } from "./tenants";

const CHANNEL_RE = /^v\d+(?:\.\d+\.\d+)?$/;
const PINNED_RE = /^v\d+\.\d+\.\d+$/;
const FILE_RE = /^[A-Za-z0-9._-]+$/;

const TYPES: Record<string, string> = {
  js: "text/javascript",
  mjs: "text/javascript",
  css: "text/css",
  json: "application/json",
  map: "application/json",
  svg: "image/svg+xml",
};

/** `GET|HEAD /v<channel>/<file>` straight from R2 key `<channel>/<file>`. */
export async function cdn(req: Request, env: Env, url: URL): Promise<Response> {
  const notFound = () => new Response("not found", { status: 404 });
  if (req.method !== "GET" && req.method !== "HEAD") return notFound();
  const [, channel, file, ...rest] = url.pathname.split("/");
  if (
    rest.length > 0 ||
    !channel ||
    !file ||
    !CHANNEL_RE.test(channel) ||
    !FILE_RE.test(file) ||
    /^\.+$/.test(file)
  )
    return notFound();

  const key = `${channel}/${file}`;
  const obj =
    req.method === "HEAD" ? await env.CDN.head(key) : await env.CDN.get(key);
  if (!obj) return notFound();

  const ext = file.includes(".") ? file.split(".").pop()!.toLowerCase() : "";
  const headers = new Headers({
    "Content-Type": TYPES[ext] ?? "application/octet-stream",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": PINNED_RE.test(channel)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=300",
    ETag: obj.httpEtag,
  });
  const body = "body" in obj ? (obj as R2ObjectBody).body : null;
  return new Response(body, { status: 200, headers });
}
