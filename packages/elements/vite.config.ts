import { readFileSync, writeFileSync } from "node:fs";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };

/** Writes `dist/manifest.json` next to the bundle. */
function manifest(): Plugin {
  return {
    name: "parrot-manifest",
    apply: "build",
    closeBundle() {
      writeFileSync(
        new URL("./dist/manifest.json", import.meta.url),
        JSON.stringify({ version, builtAt: new Date().toISOString() }) + "\n",
      );
    },
  };
}

export default defineConfig(({ command }) => ({
  // `.ce.vue` files compile in custom-element mode: their styles are inlined
  // into the component so `defineCustomElement` puts them in the shadow root.
  plugins: [vue({ customElement: /\.ce\.vue$/ }), manifest()],
  define: {
    __PARROT_VERSION__: JSON.stringify(version),
    // Library mode keeps `process.env.NODE_ENV` for the consumer; a plain
    // `<script type="module">` has no `process`, so replace it.
    ...(command === "build"
      ? { "process.env.NODE_ENV": JSON.stringify("production") }
      : {}),
  },
  build: {
    lib: {
      entry: "src/parrot.ts",
      formats: ["es"],
      fileName: () => "parrot.js",
    },
    // Vue is bundled in: no `external`.
    target: "es2022",
    // Library mode keeps ES output readable (whitespace, `@__PURE__`
    // annotations) for a consumer's bundler to tree-shake. This file goes to
    // browsers as is, so ask Rolldown for full Oxc minification, keeping
    // legal comments (`/*!`, `@license`) if a dependency ever ships one.
    rolldownOptions: {
      output: { minify: true, comments: { legal: true } },
    },
    // Browsers with native light-dark(). An older CSS target makes the
    // minifier lower it to `--lightningcss-light/dark` variables that only
    // work next to a `color-scheme` rule, which breaks the theme defaults.
    cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
  // `css: true` so inlined component styles are real in tests, not stubs.
  test: { environment: "happy-dom", css: true },
}));
