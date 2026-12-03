// Plain static server for the fixture pages (module scripts need http, and
// the page origin must be one the dev playground tenant allows).
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT ?? 4175);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript" };

createServer((req, res) => {
  const path = normalize(
    decodeURIComponent(new URL(req.url, "http://x").pathname),
  );
  const file = join(dir, path);
  if (!file.startsWith(dir) || !TYPES[extname(file)]) {
    res.writeHead(404).end("not found");
    return;
  }
  try {
    statSync(file);
  } catch {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, {
    "Content-Type": TYPES[extname(file)],
    "Cache-Control": "no-store",
  });
  createReadStream(file).pipe(res);
}).listen(port, "localhost");
