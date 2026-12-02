import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Served from https://<owner>.github.io/parrot/
  base: "/parrot/",
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: (t) => t.startsWith("parrot-") },
      },
    }),
  ],
  test: { environment: "happy-dom" },
});
