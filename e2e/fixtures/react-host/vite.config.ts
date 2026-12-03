import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A React 19 host for the e2e suite: proves <parrot-chat> needs no Vue on the page.
export default defineConfig({
  plugins: [react()],
  server: { port: 4174, strictPort: true },
});
