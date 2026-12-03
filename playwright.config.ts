import { defineConfig, devices } from "@playwright/test";

const CI = Boolean(process.env.CI);

/**
 * End-to-end: a real Chromium against `wrangler dev` (rooms + the CURRENT
 * elements build as the `v1` bundle), the built site, a React host and a
 * static fixture server. Servers are never reused, so a stale wrangler with
 * an old bundle cannot satisfy the suite.
 */
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.spec.ts",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node e2e/serve-worker.mjs",
      url: "http://localhost:8787/health",
      timeout: 180_000,
      reuseExistingServer: false,
      stdout: "pipe",
    },
    {
      command:
        "npm run build -w @parrot/site && npm run preview -w @parrot/site -- --port 4173 --strictPort",
      env: { VITE_PARROT_URL: "http://localhost:8787" },
      url: "http://localhost:4173/parrot-client/",
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: "npx vite e2e/fixtures/react-host",
      url: "http://localhost:4174/",
      timeout: 60_000,
      reuseExistingServer: false,
    },
    {
      command: "node e2e/fixtures/serve.mjs",
      url: "http://localhost:4175/host.html",
      reuseExistingServer: false,
    },
  ],
});
