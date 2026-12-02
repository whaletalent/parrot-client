/**
 * The Worker URL: build-time `VITE_PARROT_URL`; only dev falls back to
 * `wrangler dev`. A production build without it is a build error.
 */
const url =
  import.meta.env.VITE_PARROT_URL ||
  (import.meta.env.DEV ? "http://localhost:8787" : "");
if (!url) throw new Error("VITE_PARROT_URL is required for production builds");
export const PARROT_URL = url.replace(/\/+$/, "");
