import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.ts",
      miniflare: {
        compatibilityDate: "2026-12-02",
        durableObjects: { ROOMS: "RoomDO" },
        r2Buckets: ["CDN"],
        bindings: {
          TENANTS: JSON.stringify({
            scrawl: { origins: ["https://whaletalent.github.io"] },
          }),
          DEMO_SECRET: "test-demo-secret",
          TENANT_SECRET_SCRAWL: "test-scrawl-secret",
        },
      },
    }),
  ],
});
