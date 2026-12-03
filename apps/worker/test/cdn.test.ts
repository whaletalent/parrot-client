import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

const get = (path: string, method = "GET") =>
  SELF.fetch(`https://parrot.test${path}`, { method });

describe("GET /v<channel>/<file>", () => {
  it("serves a major channel with a short cache", async () => {
    const res = await get("/v1/parrot.js");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("console.log(1)");
    expect(res.headers.get("Content-Type")).toBe("text/javascript");
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(res.headers.get("ETag")).toBeTruthy();
  });

  it("serves a pinned version as immutable", async () => {
    const res = await get("/v1.2.3/parrot.js");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("console.log(2)");
    expect(res.headers.get("Cache-Control")).toBe(
      "public, max-age=31536000, immutable",
    );
  });

  it("sets content types by extension", async () => {
    const types: Record<string, string> = {
      "parrot.mjs": "text/javascript",
      "parrot.css": "text/css",
      "parrot.json": "application/json",
      "parrot.js.map": "application/json",
      "logo.svg": "image/svg+xml",
      "blob.bin": "application/octet-stream",
    };
    for (const [f, t] of Object.entries(types)) {
      const res = await get(`/v1/${f}`);
      expect(res.status, f).toBe(200);
      expect(res.headers.get("Content-Type"), f).toBe(t);
      await res.arrayBuffer();
    }
  });

  it("supports HEAD without a body", async () => {
    const res = await get("/v1/parrot.js", "HEAD");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("text/javascript");
    expect(await res.text()).toBe("");
  });

  it("404s for missing objects and bad channels", async () => {
    for (const p of [
      "/v1/missing.js",
      "/v9/parrot.js",
      "/vlatest/parrot.js",
      "/latest/parrot.js",
      "/v1.2/parrot.js",
      "/v1/",
      "/v1/a/b.js",
      "/v1/..%2Fv1.2.3%2Fparrot.js",
      "/v1/%2e%2e",
      "/v1/bad%20name.js",
    ]) {
      const res = await get(p);
      expect(res.status, p).toBe(404);
      await res.arrayBuffer();
    }
  });

  it("marks 404s as uncacheable", async () => {
    for (const p of ["/v1/missing.js", "/v9/parrot.js", "/v1/a/b.js"]) {
      const res = await get(p);
      expect(res.status, p).toBe(404);
      expect(res.headers.get("Cache-Control"), p).toBe("no-store");
      await res.arrayBuffer();
    }
  });

  it("rejects writes", async () => {
    const res = await get("/v1/parrot.js", "POST");
    expect(res.status).toBe(404);
  });
});
