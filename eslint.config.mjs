import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import pluginVue from "eslint-plugin-vue";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/",
      "**/dist/",
      "**/build/",
      "**/coverage/",
      "**/.wrangler/",
      ".superpowers/",
      "apps/worker/test/fixtures/",
      "apps/worker/cdn/",
      "graphify-out/",
      "e2e/.cdn/",
      "test-results/",
      "playwright-report/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    // Section components are named after the copy sections (Hero, Embed...).
    files: ["apps/site/src/sections/*.vue"],
    rules: { "vue/multi-word-component-names": "off" },
  },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  prettier,
);
