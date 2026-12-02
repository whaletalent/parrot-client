import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("worker routes", () => {
  it("GET /health is 200 ok", async () => {
    const r = await SELF.fetch("https://parrot.test/health");
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("ok");
  });
  it("everything else is 404", async () => {
    expect((await SELF.fetch("https://parrot.test/nope")).status).toBe(404);
  });
});
