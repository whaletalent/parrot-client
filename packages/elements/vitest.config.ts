import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // `.ce.vue` files compile in custom-element mode: their styles are inlined
  // into the component so `defineCustomElement` puts them in the shadow root.
  plugins: [vue({ customElement: /\.ce\.vue$/ })],
  // `css: true` so inlined component styles are real in tests, not stubs.
  test: { environment: "happy-dom", css: true },
});
