import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.ts",
      miniflare: {
        compatibilityDate: "2026-12-02",
        durableObjects: { ROOMS: { className: "RoomDO", useSQLite: true } },
        assets: {
          directory: "./test/fixtures/cdn",
          binding: "ASSETS",
          routerConfig: { invoke_user_worker_ahead_of_assets: true },
        },
        ratelimits: {
          DEMO_LIMIT: {
            namespace_id: "1001",
            simple: { limit: 10, period: 60 },
          },
        },
        bindings: {
          TENANTS: JSON.stringify({
            scrawl: { origins: ["https://whaletalent.github.io"] },
            playground: { origins: ["https://whaletalent.github.io"] },
          }),
          DEMO_SECRET: "test-demo-secret",
          TENANT_SECRET_SCRAWL: "test-scrawl-secret",
        },
      },
    }),
  ],
});
