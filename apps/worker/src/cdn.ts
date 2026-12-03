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

/** `GET|HEAD /v<channel>/<file>` from the Workers static asset `/<channel>/<file>`. */
export async function cdn(req: Request, env: Env, url: URL): Promise<Response> {
  const notFound = () =>
    new Response("not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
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

  const asset = await env.ASSETS.fetch(
    new Request(new URL(`/${channel}/${file}`, req.url), {
      method: req.method,
    }),
  );
  if (asset.status !== 200) {
    await asset.body?.cancel();
    return notFound();
  }

  const ext = file.includes(".") ? file.split(".").pop()!.toLowerCase() : "";
  const headers = new Headers({
    "Content-Type": TYPES[ext] ?? "application/octet-stream",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": PINNED_RE.test(channel)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=300",
  });
  const etag = asset.headers.get("ETag");
  if (etag) headers.set("ETag", etag);
  return new Response(req.method === "HEAD" ? null : asset.body, {
    status: 200,
    headers,
  });
}
