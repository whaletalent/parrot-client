import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // GitHub Pages serves the repo whaletalent/parrot-client at
  // https://whaletalent.github.io/parrot-client/
  base: "/parrot-client/",
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: (t) => t.startsWith("parrot-") },
      },
    }),
  ],
  build: {
    // Keep light-dark() native. Lowered, it becomes `--lightningcss-*`
    // variables resolved where the tokens are declared (:root, light), so the
    // dark hero (`color-scheme: dark` on one section) would stay light.
    cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"],
    // Keep legal comments (`/*! … */`, `@license`): Vite drops them when it
    // minifies, and the LaserFlow chunk must carry React Bits' licence.
    rolldownOptions: { output: { comments: { legal: true } } },
  },
  test: { environment: "happy-dom" },
});
