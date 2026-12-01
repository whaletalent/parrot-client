import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";

// In development the chat server (server.js) runs on :8080; Vite proxies the
// websocket and the online-users endpoint to it, so the client always talks
// to its own origin.
const server = process.env.PARROT_SERVER ?? "http://localhost:8080";

export default defineConfig({
  plugins: [vue(), vuetify({ autoImport: true })],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    port: 5173,
    proxy: {
      "/socket.io": { target: server, ws: true },
      "/online": server,
    },
  },
});
