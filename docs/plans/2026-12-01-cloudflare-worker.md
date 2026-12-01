# Plan: production on GitHub Pages + a Cloudflare Worker

Status: planned, not started.

## Goal

Run Parrot in production without a server that sleeps: the Vue client on GitHub
Pages, the chat on a Cloudflare Worker with a Durable Object (it hibernates when
idle and wakes in milliseconds, free tier). `server.js` stays in the project and
keeps running the chat locally (and on any Node host).

## Constraints

- Keep Vue 3, Vuetify and WebSockets. No Nuxt, no BFF, no history or accounts.
- Socket.IO leaves: it has its own protocol and cannot run in a Worker. Both
  servers speak plain WebSocket so the client is the same everywhere.
- Local and production must follow the same rules: one shared protocol module.
- Nothing in production depends on the local server, and vice versa.

## Target layout

```
shared/chat.js        message names, limits and validation (used by both servers)
server.js             local server: Express (static + /online) + `ws`
worker/
  index.js            Worker: GET /online, WebSocket upgrade → Durable Object
  chat-room.js        Durable Object: the room (users, broadcast, hibernation)
  wrangler.toml       Worker config (Durable Object binding + migration)
src/lib/chat-socket.js client wrapper: WebSocket + reconnect + JSON messages
src/views/Chat.vue    uses chat-socket.js instead of socket.io-client
```

## Protocol (shared/chat.js)

JSON messages over one WebSocket, `{ type, ...payload }`:

| From   | type        | payload                  | Meaning                                  |
| ------ | ----------- | ------------------------ | ---------------------------------------- |
| client | `join`      | `nick`, `color`          | enter the room (sent on every (re)connect) |
| client | `message`   | `message`                | say something                            |
| server | `joined`    | `user` (`id`,`nick`,`color`) | someone entered                      |
| server | `left`      | `id`                     | someone left                             |
| server | `message`   | `user`, `color`, `message` | a message for everyone                 |
| server | `users`     | `users[]`                | full list, sent to a client after `join` |

Limits stay as today: nickname 1–40 characters, colour from the theme list,
message 1–225 characters; name and colour always come from the server's record.
`shared/chat.js` exports `MAX_MESSAGE`, `MAX_NICK`, `COLORS`, `parse(raw)` and
`validateJoin` / `validateMessage`, so both servers reject the same things.

Sending the user list on `join` replaces the extra `GET /online` round trip;
`GET /online` stays for compatibility.

## Steps

1. **Shared protocol.** Create `shared/chat.js` with the table above and unit
   tests (Vitest or `node --test`): valid/invalid joins and messages, oversize
   text, unknown types, malformed JSON.
2. **Local server on `ws`.** Replace Socket.IO in `server.js` with `ws` on the
   same HTTP server (path `/ws`), keep Express for static files and `/online`,
   keep the same-origin rule (`CORS_ORIGIN` / origin check on upgrade). Add a
   test that starts `server.js`, connects two `ws` clients and checks join,
   message, oversize rejection and leave.
3. **Client.** Add `src/lib/chat-socket.js` (native `WebSocket`, exponential
   reconnect capped at ~5 s, re-`join` on open, `onStatus` for the banner). Port
   `Chat.vue` to it; keep the current UI, banner and disabled-while-offline
   behaviour. URL: `VITE_CHAT_URL` (defaults to same origin `/ws`); the Vite
   proxy forwards `/ws` to `server.js` in development. Remove `socket.io` and
   `socket.io-client`.
4. **Worker.** `worker/` with Wrangler: the Worker routes `GET /online` and
   WebSocket upgrades to one Durable Object (`idFromName("lobby")`); the Durable
   Object uses the WebSocket Hibernation API (`acceptWebSocket`,
   `webSocketMessage`, `webSocketClose`) and keeps each user in the socket's
   attachment so the list survives hibernation. It imports `shared/chat.js`.
   Allowed origin from a Worker variable (the Pages URL). Test locally with
   `wrangler dev` using the same two-client script as step 2.
5. **Deploy.**
   - Worker: `wrangler deploy` (Cloudflare account + API token as a GitHub
     secret if deployed from CI).
   - Pages: a `deploy.yml` workflow builds with `VITE_CHAT_URL=wss://<worker>/ws`
     and `base: "/parrot-client/"` in Vite, then publishes `dist/`.
   - README: local vs production, the two URLs, the environment variables.
6. **Repo standard (optional, same PR or next).** Rename `master` → `main`, add
   CI (lint, build, tests), Dependabot, branch protection, as in the other
   projects.

## Checks before calling it done

- Two browsers chat locally (`npm start` + `npm run dev`) and in production.
- Killing and restarting `server.js` / redeploying the Worker: the banner
  shows, then the chat reconnects and the user is back in the list.
- An idle Worker: first visit after a long pause connects in under a second.
- Oversize and malformed messages are ignored by both servers (same tests).
- Free-tier limits and the Durable Objects pricing checked at the time of the
  migration (they change).

## Risks

- Durable Objects on the free plan and their limits: confirm before starting.
- Hibernation drops in-memory state; anything needed after waking lives in
  socket attachments (users) — there is no message history to keep.
- GitHub Pages project URL needs the Vite `base` set, or assets 404.
