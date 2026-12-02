/** The Worker URL: build-time `VITE_PARROT_URL`, `wrangler dev` otherwise. */
export const PARROT_URL = (
  import.meta.env.VITE_PARROT_URL || "http://localhost:8787"
).replace(/\/+$/, "");
