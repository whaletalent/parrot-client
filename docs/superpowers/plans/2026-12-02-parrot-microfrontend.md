# Parrot Microfrontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Parrot into a chat that any page loads at runtime as web components (`<parrot-chat>`, `<parrot-unread-badge>`, `<parrot-presence>`), served with its own backend on Cloudflare, documented by a landing page with a live token playground, and running inside every Scrawl room.

**Architecture:** npm-workspaces monorepo. A Cloudflare Worker is Parrot's own backend (one Durable Object per room, JWT auth, demo-token endpoint) and also serves the versioned widget bundle as static assets. The widget is Vue 3 custom elements in shadow DOM sharing one runtime singleton. The static site (GitHub Pages) consumes the widget exactly like a host does. Scrawl's `ws-server` signs Parrot tokens; its web app embeds the elements.

**Tech Stack:** TypeScript, Vue 3 (`defineCustomElement`), Vite (library mode), Cloudflare Workers + Durable Objects (SQLite storage, WebSocket Hibernation) + static assets, `jose`, Vitest, `@cloudflare/vitest-pool-workers`, Playwright, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-02-parrot-microfrontend-design.md` (read it first; section numbers below refer to it).

## Global Constraints

- Node 24 (`.nvmrc`), npm workspaces, TypeScript everywhere. Locally prefix commands with `PATH=$HOME/.nvm/versions/node/v24*/bin:$PATH` if `node -v` is not 24.
- House repo standard: copy base files from `~/Work/Pessoal/.github/templates` (dotfiles, `eslint.config.mjs`, `tsconfig.base.json`, dependabot, `ci.yml`, `pr-title` workflow, README/CLAUDE.md skeletons). Conventional Commits. Branch + PR + merge commit; never push to `main`.
- Commits authored as `40327368+whaletalent@users.noreply.github.com`; `gh` calls for this repo use `GH_TOKEN=$(gh auth token --user whaletalent)`.
- Free tiers only (Cloudflare Workers/DO/static assets, GitHub Pages); no R2 (it needs a payment method). Worker on its `*.workers.dev` URL.
- Vuetify, Socket.IO, Express, `server.js` and the old `src/` app are removed.
- No Parrot brand colours, logos or fonts inside the widget. Only the optional `powered-by` part says "Parrot".
- Limits (spec §5.4): message 1–500 chars (UTF-16 length, trimmed non-empty), nick 1–40, room ≤ 64, history 50, rate 5 messages / 5 s per `sub`, auth within 5 s, token `exp` ≤ 300 s from `iat`.
- Contract v1 names (spec §5.7) are exact; renaming any is a `/v2/` change.
- Widget strings in `en` and `pt-BR`; site copy in English, taken verbatim from spec §7.

## Review Focus

1. **Token expires while the tab sleeps** (laptop lid closed, background tab): on wake the reconnect gets `token_expired`; the runtime must emit `parrot:token-expiring` once, show the banner, and wait for a new `token`, not reconnect in a loop. → Task 6 test `waits for a new token after token_expired`.
2. **Hostile or odd message text** (HTML, `<script>`, 500-char unbroken strings, emoji, RTL): rendered as text, wraps inside the bubble, length counted the same on both sides. → Task 1 test `counts length in UTF-16 units like the client`, Task 7 test `renders html as text and wraps long words`.
3. **Same user in two tabs**: one presence entry; closing one tab does not broadcast `left`. → Task 4 test `one presence entry per sub across sockets`.
4. **Two Parrot bundles on one page** (host loads `/v1/` and a pinned version): the second does not throw or re-register. → Task 8 test `second load warns and keeps the first registration`.
5. **Host changes the `token` to another room** (Scrawl "play again" creates a new room instance): the runtime drops the old room state and connects to the new one; no messages bleed across. → Task 6 test `switching room clears messages and reconnects`.

## Where BFF, microfrontend and web components live

| Concept                        | What it means here                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Tasks                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| **Web component**              | Browser-native custom elements with shadow DOM: `<parrot-chat>`, `<parrot-unread-badge>`, `<parrot-presence>`. Isolation (styles both ways), attributes as input, `CustomEvent` (`bubbles`, `composed`) as output, CSS custom properties, `::part()` and `<slot>` as the styling surface. Built with Vue `defineCustomElement`, but the host only sees standard DOM.                                                                                                                 | 7, 8                    |
| **Microfrontend**              | A slice of UI owned and deployed by another team, composed into the host **at runtime**. Here: loaded by URL (no npm, no host build), version channels `/v1/` vs `/v1.x.y/` (independent deploy), a frozen public contract with a snapshot test, several fragments sharing one runtime singleton, failure isolation (a Parrot outage never breaks the host), and its own backend (vertical slice). The site and Scrawl are two independent hosts consuming the same deployed bundle. | 5b, 6, 8, 9, 10, 11, 14 |
| **BFF (backend for frontend)** | A backend shaped for one specific frontend, holding what the browser can't. Three places: (1) the **Worker** is the widget's own backend (protocol shaped for the widget, not a general API); (2) **`POST /demo/token`** is the static site's BFF, signing tokens the site cannot hold a secret for; (3) Scrawl's **`ws-server`** acts as Scrawl's BFF for the token exchange, turning a Scrawl identity into a Parrot token. No separate BFF service is built.                      | 3, 4, 5, 13             |

Each task below is tagged **[WC]**, **[MFE]** or **[BFF]** where it carries one of these roles.

## File Structure

```
package.json                     workspaces: packages/*, apps/*; root scripts lint/format/typecheck/test/build/test:e2e
tsconfig.base.json, eslint.config.mjs, .prettierrc, .prettierignore, .editorconfig, .nvmrc
.github/workflows/ci.yml         lint, format:check, typecheck, test, build, e2e
.github/workflows/deploy-site.yml        site → GitHub Pages (push to main)
.github/workflows/deploy-worker.yml      wrangler deploy (push to main, apps/worker/** changed)
.github/workflows/release-widget.yml     (replaced) see Task 9: release = commit versioned folder under apps/worker/cdn
.github/dependabot.yml, .github/workflows/pr-title.yml
packages/protocol/src/limits.ts          LIMITS, CLOSE codes
packages/protocol/src/messages.ts        message types, parseClient, parseServer
packages/protocol/src/claims.ts          ParrotClaims, validateClaims, decodeClaimsUnverified
packages/protocol/src/index.ts
packages/protocol/test/*.test.ts
apps/worker/wrangler.toml                DO binding ROOMS (RoomDO, sqlite), R2 binding CDN, vars TENANTS
apps/worker/src/index.ts                 fetch router: /ws, /demo/token, /v*/…, /health
apps/worker/src/tenants.ts               loadTenants, originAllowed
apps/worker/src/auth.ts                  verifyToken
apps/worker/src/room.ts                  RoomDO
apps/worker/src/room-store.ts            SQLite history + read marks
apps/worker/src/demo-token.ts            issueDemoToken
apps/worker/src/cdn.ts                   serveBundle
apps/worker/test/*.test.ts
packages/elements/vite.config.ts         lib mode, entry src/parrot.ts, output parrot.js (+ chunks)
packages/elements/src/parrot.ts          entry: register()
packages/elements/src/register.ts        register, double-load guard
packages/elements/src/contract.ts        CONTRACT (the v1 public surface as data)
packages/elements/src/runtime/runtime.ts getRuntime, Runtime
packages/elements/src/runtime/socket.ts  ParrotSocket (connect, backoff, auth, send)
packages/elements/src/runtime/state.ts   reactive ParrotState
packages/elements/src/dom-events.ts      emitParrot(host, name, detail)
packages/elements/src/i18n.ts            strings en/pt-BR, pickLang
packages/elements/src/theme.css          token defaults (shared by all elements)
packages/elements/src/elements/ParrotChat.ce.vue
packages/elements/src/elements/ParrotUnreadBadge.ce.vue
packages/elements/src/elements/ParrotPresence.ce.vue
packages/elements/test/*.test.ts
apps/site/                                Vite + Vue static site: landing, docs, playground
e2e/                                      Playwright specs + fixtures (hostile-host.html)
README.md, CLAUDE.md
```

Deleted: `server.js`, `src/`, `index.html` (root), `vite.config.js` (root), `public/` (root assets move to `apps/site/public` if kept), `docs/plans/2026-12-01-cloudflare-worker.md` (superseded; delete with a note in the commit message).

---

## Part A: the Parrot repository

### Task 0: Repository reset and house standard

**Files:**

- Create: root `package.json`, `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.editorconfig`, `.nvmrc`, `.github/dependabot.yml`, `.github/workflows/ci.yml`, `.github/workflows/pr-title.yml`, `CLAUDE.md`
- Delete: the files listed above under "Deleted"

**Interfaces:**

- Produces: workspaces `@parrot/protocol`, `@parrot/worker`, `@parrot/elements`, `@parrot/site`; root scripts `lint`, `format`, `format:check`, `typecheck`, `test`, `build`, `test:e2e`.

- [ ] **Step 1: Merge pending work.** Open PRs for `chore/update-stack` and `docs/microfrontend-design` against `master` and merge them (merge commit), so the reset starts from a clean base.
- [ ] **Step 2: Rename and modernise the GitHub repo** (owner approved): `gh repo rename parrot -R whaletalent/parrot-client`; rename default branch `master` → `main` (`gh api -X POST repos/whaletalent/parrot/branches/master/rename -f new_name=main`); set description "Realtime chat you embed in any page as web components.", topics `web-components microfrontend vue cloudflare-workers chat`, homepage `https://whaletalent.github.io/parrot/`. Locally: `git remote set-url origin git@github.com-pessoal:whaletalent/parrot.git`, `git fetch && git branch -m master main && git branch -u origin/main main`, rename folder `~/Work/Pessoal/parrot-client` → `~/Work/Pessoal/parrot`. Close the stale `dependabot/*` remote branches' PRs.
- [ ] **Step 3: On branch `chore/monorepo-reset`, delete the old app and add the workspace skeleton** with empty `packages/protocol`, `packages/elements`, `apps/worker`, `apps/site` (each a `package.json` with `name`, `private`, `type: module`, and the scripts it will need, `test` = `vitest run`).
- [ ] **Step 4: Verify** `npm install && npm run lint && npm run format:check && npm run typecheck` all exit 0.
- [ ] **Step 5: Commit** `chore: reset Parrot into a workspaces monorepo`, push, open PR; after CI passes, merge. Then apply the `main` ruleset as in the other repos (PR required, merge-commit only, required checks `checks` + `conventional-commits`; add `e2e` after Task 12), auto-delete branches, secret scanning + push protection.

### Task 1: Protocol package

**Files:**

- Create: `packages/protocol/src/{limits,messages,claims,index}.ts`
- Test: `packages/protocol/test/{messages,claims}.test.ts`

**Interfaces:**

- Produces:
  - `LIMITS = { messageMax: 500, nickMax: 40, roomMax: 64, history: 50, authTimeoutMs: 5000, rateWindowMs: 5000, rateMax: 5, tokenMaxTtlS: 300, refreshLeadS: 60 } as const`
  - `CLOSE = { authFailed: 4001, tokenExpired: 4002, identityChanged: 4003, authTimeout: 4004, wrongRoom: 4005 } as const`
  - `type User = { id: string; nick: string; color: string }` (`id` = JWT `sub`)
  - `type ChatMessage = { id: string; user: User; text: string; ts: number; clientId?: string }`
  - `type ErrorCode = "auth_failed" | "token_expired" | "rate_limited" | "too_long" | "empty" | "bad_message"`
  - `type ClientMsg = { type: "auth"; token: string } | { type: "message"; text: string; clientId: string } | { type: "read"; upTo: string }`
  - `type ServerMsg = { type: "welcome"; you: User; users: User[]; history: ChatMessage[]; unread: number } | { type: "joined"; user: User } | { type: "left"; userId: string } | { type: "message"; message: ChatMessage } | { type: "error"; code: ErrorCode; message: string }`
  - `parseClient(raw: string): ClientMsg | null`, `parseServer(raw: string): ServerMsg | null`
  - `checkText(text: unknown): { ok: true; text: string } | { ok: false; code: "empty" | "too_long" | "bad_message" }`
  - `type ParrotClaims = { iss: string; sub: string; room: string; nick: string; color: string; lang?: "en" | "pt-BR"; iat: number; exp: number }`
  - `validateClaims(payload: unknown): ParrotClaims | null` (shape, lengths, `exp - iat <= 300`, colour is `#rgb`/`#rrggbb` or `hsl(...)`/`rgb(...)` matched by a strict regex; no `url(`, `;`, `}`)
  - `decodeClaimsUnverified(token: string): ParrotClaims | null` (base64url payload decode, used by the browser only to read `iss`/`room`/`exp`)

- [ ] **Step 1: Write failing tests** covering: `parseClient` accepts each client type and rejects unknown `type`, malformed JSON, missing fields, non-string `token`; `checkText("  ")` → `empty`; `checkText("a".repeat(501))` → `too_long`; `checkText("a".repeat(500))` ok; test `counts length in UTF-16 units like the client`: `checkText("😀".repeat(250))` ok and `"😀".repeat(251)` → `too_long`; `validateClaims` rejects `exp - iat = 301`, nick of 41 chars, room of 65 chars, colour `red;background:url(x)`, accepts `#e4572e`; `decodeClaimsUnverified` round-trips a token built with `jose` `SignJWT` and returns `null` for `"not.a.token"`.
- [ ] **Step 2: Run** `npm test -w @parrot/protocol` → FAIL (modules missing).
- [ ] **Step 3: Implement** the files above; no runtime dependencies (`jose` only as a devDependency for the test).
- [ ] **Step 4: Run** `npm test -w @parrot/protocol` → PASS; `npm run typecheck` → 0.
- [ ] **Step 5: Commit** `feat(protocol): add the shared message and token contract`.

### Task 2: Worker skeleton, tenants and token verification [BFF]

The Worker is the microfrontend's own backend; this task gives it the trust boundary.

**Files:**

- Create: `apps/worker/wrangler.toml`, `apps/worker/src/{index,tenants,auth}.ts`, `apps/worker/vitest.config.ts`
- Test: `apps/worker/test/auth.test.ts`

**Interfaces:**

- Consumes: `validateClaims`, `LIMITS` from Task 1.
- Produces:
  - `type Tenant = { id: string; origins: string[]; secret: Uint8Array }`
  - `type Env = { ROOMS: DurableObjectNamespace; CDN: R2Bucket; TENANTS: string; DEMO_SECRET: string; [k: \`TENANT_SECRET_${string}\`]: string }`
  - `loadTenants(env: Env): Map<string, Tenant>` (`TENANTS` JSON `{ "<id>": { "origins": [...] } }`; secret from `TENANT_SECRET_<ID uppercased>`; `playground` tenant's secret is `DEMO_SECRET`; tenants without a secret are skipped with a console warning)
  - `originAllowed(tenant: Tenant, origin: string | null): boolean` (exact match; `null` → false)
  - `verifyToken(token: string, tenant: Tenant): Promise<{ ok: true; claims: ParrotClaims } | { ok: false; code: "auth_failed" | "token_expired" }>` (jose `jwtVerify` HS256, `issuer: tenant.id`, then `validateClaims`)
- `wrangler.toml`: `name = "parrot"`, `compatibility_date` = today, DO binding `ROOMS` class `RoomDO` with `new_sqlite_classes = ["RoomDO"]` migration, R2 binding `CDN` bucket `parrot-cdn`, `[vars] TENANTS` containing `scrawl` and `playground` with origins `https://whaletalent.github.io`; a `[env.dev]` adding `http://localhost:5173`, `http://localhost:4173`, `http://localhost:3000`.

- [ ] **Step 1: Write failing tests**: valid token → ok with claims; wrong secret → `auth_failed`; `iss` of another tenant → `auth_failed`; expired → `token_expired`; claims failing `validateClaims` → `auth_failed`; `originAllowed` exact-match cases; `loadTenants` skips a tenant without secret.
- [ ] **Step 2: Run** `npm test -w @parrot/worker` → FAIL.
- [ ] **Step 3: Implement**; `index.ts` routes `GET /health` → `200 ok`, everything else `404` for now.
- [ ] **Step 4: Run** tests → PASS.
- [ ] **Step 5: Commit** `feat(worker): add tenants and token verification`.

### Task 3: RoomDO: auth handshake, presence and messages [BFF]

**Files:**

- Create: `apps/worker/src/room.ts`, `apps/worker/src/room-store.ts`
- Modify: `apps/worker/src/index.ts` (route `GET /ws`)
- Test: `apps/worker/test/room.test.ts`

**Interfaces:**

- Consumes: Tasks 1–2.
- Produces:
  - WebSocket endpoint `GET /ws?tenant=<id>&room=<room>` (tenant and room are not secrets; they pick the Durable Object). The Worker checks `Upgrade: websocket`, that the tenant exists and `originAllowed(tenant, Origin)`; otherwise `403`. Then forwards to `env.ROOMS.get(env.ROOMS.idFromName(\`${tenant}:${room}\`))`.
  - `class RoomDO` using `ctx.acceptWebSocket`, `webSocketMessage`, `webSocketClose`; per-socket attachment `{ state: "pending" | "authed"; tenant: string; room: string; user?: User; exp?: number; openedAt: number }`.
  - Handshake: first message must be `auth` within `LIMITS.authTimeoutMs` (DO alarm) or close `CLOSE.authTimeout`. `verifyToken` failure → send `error` then close `authFailed`/`tokenExpired`. Claims `room` ≠ attachment room or `iss` ≠ tenant → close `wrongRoom`. Success → attachment `authed`, send `welcome` (history from store, `unread` from store), broadcast `joined` only if this `sub` had no other authed socket.
  - Re-auth on an authed socket: same `sub` and `room` required, else close `identityChanged`; updates `exp`, no broadcast.
  - `message`: `checkText`; rate limit 5 per 5 s per `sub` (in-memory sliding window; resets on hibernation, acceptable) → `error rate_limited`; else store + broadcast `message` with `id` (monotonic, e.g. `ts` base36 + counter), `ts = Date.now()`, sender's `clientId` echoed.
  - `read`: store `upTo` for `sub`.
  - Close: broadcast `left` only when the last socket of that `sub` closes.
  - `RoomStore` (`room-store.ts`) over `ctx.storage.sql`: `append(msg): void` (keeps the newest 50), `history(): ChatMessage[]`, `setRead(sub, upTo)`, `unreadFor(sub): number`, `touch()`, `wipe()`.

- [ ] **Step 1: Write failing tests** with `@cloudflare/vitest-pool-workers` (`SELF.fetch` upgrade + WebSocket clients): `rejects an origin outside the tenant` (403); `closes with 4004 when no auth arrives` (advance alarm); `welcome carries history and users`; `rejects a token for another room with 4005`; `one presence entry per sub across sockets` (two sockets same `sub`: one `joined`, closing one sends no `left`, closing both sends `left`); `rejects re-auth with a different sub with 4003`; `rate limits the sixth message within five seconds`; `keeps only the newest 50 messages`; `isolates rooms and tenants` (same room name under `scrawl` and `playground` see different histories); `unread counts messages after the read mark`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(worker): add rooms with auth handshake, presence and history`.

### Task 4: Token expiry, hibernation and room cleanup [BFF]

**Files:**

- Modify: `apps/worker/src/room.ts`, `apps/worker/src/room-store.ts`
- Test: `apps/worker/test/room-lifecycle.test.ts`

**Interfaces:**

- Produces: a single DO alarm scheduled at `min(earliest pending-auth deadline, earliest authed exp, lastActivity + 24 h)`. On alarm: close authed sockets whose `exp` passed with `CLOSE.tokenExpired` (sending `error token_expired` first); close stale pending sockets; if no sockets and `lastActivity + 24 h` passed, `store.wipe()`.

- [ ] **Step 1: Write failing tests**: `closes a socket at token exp without refresh`; `a refreshed token keeps the socket open past the first exp`; `presence survives hibernation` (use the pool's hibernation helpers or re-instantiate via `runInDurableObject` and read attachments); `wipes history 24 h after last activity`; `one presence entry per sub across sockets` still holds after a hibernation cycle.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(worker): expire sockets with their tokens and clean idle rooms`.

### Task 5: Demo token endpoint and CDN route [BFF] [MFE]

`/demo/token` is the static site's BFF. The CDN route is what makes runtime loading and independent deploys possible.

**Files:**

- Create: `apps/worker/src/demo-token.ts`, `apps/worker/src/cdn.ts`
- Modify: `apps/worker/src/index.ts`, `apps/worker/wrangler.toml` (rate-limit binding `DEMO_LIMIT`, e.g. 10 requests / 60 s per key)
- Test: `apps/worker/test/{demo-token,cdn}.test.ts`

**Interfaces:**

- Produces:
  - `POST /demo/token` (CORS for `playground` origins only) → `200 { token: string, room: string }`. `room` = `playground-<n>` where `n` = a value from 1 to 3, chosen at random (small fixed set, so visitors meet each other). Nick = adjective + bird from a fixed list (`"Swift Parrot"`, …), colour from a fixed palette of 8 accessible hues, `sub` = random UUID, `exp` = 120 s. Rate-limited by `CF-Connecting-IP` → `429`.
  - `GET /v<channel>/<file>` where channel matches `^v\d+$` or `^v\d+\.\d+\.\d+$`: reads `CDN` object `<channel>/<file>`; `404` if missing; `Content-Type` by extension; `Access-Control-Allow-Origin: *`; `Cache-Control: public, max-age=31536000, immutable` for pinned, `public, max-age=300` for major channel; `ETag` passthrough.

- [ ] **Step 1: Write failing tests**: demo token verifies against `playground` tenant and has `exp - iat = 120`; 11th call in a minute → 429; disallowed origin gets no CORS header; CDN pinned vs channel `Cache-Control`; unknown channel pattern (`/vlatest/parrot.js`) → 404; `.js` served as `text/javascript`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Deploy once by hand to obtain the URL** (no R2 bucket; see Task 5b): `wrangler secret put DEMO_SECRET` and `TENANT_SECRET_SCRAWL` (random 32-byte base64url values; store the Scrawl one for Task 13); `wrangler deploy`. Record the `https://parrot.<account>.workers.dev` URL in README and as repository variable `PARROT_URL`.
- [ ] **Step 6: Commit** `feat(worker): add the demo token endpoint and the versioned CDN route`; add `.github/workflows/deploy-worker.yml` (on push to `main` with `apps/worker/**` or `packages/protocol/**` changed; secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) in the same commit.

### Task 5b: Serve the bundle from Workers static assets instead of R2 [MFE]

Added 2026-12-02: R2 requires a payment method; the owner chose not to add one. Spec §5.6 (revised).

**Files:**

- Modify: `apps/worker/wrangler.toml` (remove the `CDN` R2 binding in both envs; add `[assets] directory = "./cdn"`, `binding = "ASSETS"`, `run_worker_first = true`), `apps/worker/src/cdn.ts`, `apps/worker/src/tenants.ts` (`Env.CDN` → `Env.ASSETS: Fetcher`), `apps/worker/vitest.config.ts`
- Create: `apps/worker/cdn/.gitkeep`, a test fixture folder for assets
- Test: `apps/worker/test/cdn.test.ts` (adapt)

**Interfaces:**

- Produces: `serveBundle(req, env)` reads `env.ASSETS.fetch(new Request(new URL("/<channel>/<file>", req.url)))`; same validation, content types, CORS and `Cache-Control` rules as Task 5 (static assets' own caching headers are overridden); `404` when the asset is missing; GET and HEAD.

- [ ] **Step 1: Adapt the CDN tests** to the assets binding (fixture files under the test assets directory, e.g. `v1/parrot.js`, `v1.0.0/parrot.js`); keep every Task 5 CDN assertion. Run → FAIL.
- [ ] **Step 2: Implement**; remove R2 from config and types. Run worker tests → PASS; `wrangler deploy --dry-run` accepts the config.
- [ ] **Step 3: Commit** `refactor(worker): serve the bundle from static assets instead of R2`.

### Task 6: Shared runtime [MFE]

One connection and one state for every Parrot fragment on the page. Framework-agnostic TypeScript plus Vue reactivity for state.

**Files:**

- Create: `packages/elements/src/runtime/{socket,state,runtime}.ts`
- Test: `packages/elements/test/runtime.test.ts` (Vitest, `happy-dom`, a fake WebSocket server via `mock-socket` or a hand-written fake)

**Interfaces:**

- Consumes: `parseServer`, `decodeClaimsUnverified`, `LIMITS`, `CLOSE` from Task 1.
- Produces:
  - `type Status = "idle" | "connecting" | "online" | "offline" | "unavailable" | "needs-token"`
  - `type ParrotState = { status: Status; you: User | null; users: User[]; messages: ChatMessage[]; unread: number; lastReadId: string | null; error: ErrorCode | null }` (Vue `reactive`)
  - `getRuntime(): Runtime` (module singleton)
  - `class Runtime { state: ParrotState; setToken(token: string | null, server?: string): void; send(text: string): { ok: boolean; code?: ErrorCode }; setOpen(id: symbol, open: boolean): void; on(event: RuntimeEvent, cb: (detail: unknown) => void): () => void }`
  - `type RuntimeEvent = "ready" | "message" | "unread" | "presence" | "status" | "error" | "token-expiring"`
  - Default server: `new URL(import.meta.url).origin` with `wss:`/`ws:` scheme and path `/ws` (the bundle is served by the same Worker); `server` overrides. Socket URL `…/ws?tenant=<iss>&room=<room>` from the decoded claims.
  - Reconnect: exponential backoff from 500 ms, cap 10 s, jitter ±20 %; after 3 failed attempts status `unavailable` (keeps retrying). On close `4002`/`4001`/`4003`/`4005`: no retry, status `needs-token`, emit `token-expiring` once.
  - Refresh: timer at `exp - LIMITS.refreshLeadS` emits `token-expiring`; a new `setToken` with the same `iss`+`room` sends `auth` on the open socket; a different room tears down state and reconnects.
  - Read: messages count as read while at least one registered `parrot-chat` is open (`setOpen`) **and** `document.visibilityState === "visible"`; then `unread = 0` and send `read` with the newest id (debounced 300 ms).
  - Sending: optimistic message with `clientId` (uuid), replaced by the server echo; on `error rate_limited` the optimistic one is marked failed.

- [ ] **Step 1: Write failing tests**: `connects once for many consumers`; `derives ws url from the bundle origin` (stub `import.meta.url`); `waits for a new token after token_expired` (close 4002 → status `needs-token`, exactly one `token-expiring`, no reconnect attempts while waiting); `refreshes auth on the open socket`; `switching room clears messages and reconnects`; `counts unread only while closed or hidden`; `backs off and reports unavailable after three failures`; `replaces the optimistic message with the echo`.
- [ ] **Step 2: Run** `npm test -w @parrot/elements` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(elements): add the shared runtime`.

### Task 7: `<parrot-chat>` web component [WC]

**Files:**

- Create: `packages/elements/src/elements/ParrotChat.ce.vue`, `packages/elements/src/{dom-events,i18n}.ts`, `packages/elements/src/theme.css`
- Test: `packages/elements/test/parrot-chat.test.ts`

**Interfaces:**

- Consumes: `getRuntime()` (Task 6).
- Produces:
  - `emitParrot(host: HTMLElement, name: \`parrot:${string}\`, detail: unknown): void`→`host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))`. Do **not** use Vue `emit`(Vue CE events have array`detail`and do not cross the shadow boundary); get the host with Vue's`useHost()`.
  - Attributes/props: `token: string`, `open: boolean`, `lang: "en" | "pt-BR"` (resolved in this order: the attribute, the token's `lang` claim, `document.documentElement.lang` (starting with `pt` → `pt-BR`), then `en`), `server: string`.
  - Events forwarded from the runtime (each element forwards; only `parrot-chat` forwards `token-expiring`): `parrot:ready`, `parrot:message` (detail `ChatMessage`), `parrot:unread` (detail `number`), `parrot:presence` (detail `User[]`), `parrot:status` (detail `Status`), `parrot:error` (detail `{ code, message }`), `parrot:token-expiring` (detail `{ exp: number }`).
  - Parts: `header`, `messages`, `message`, `message-own` (both `message` and `message-own` on own messages: `part="message message-own"`), `author`, `text`, `time`, `composer`, `input`, `send-button`, `banner`, `empty`, `powered-by`. Slots: `header`, `empty`, `send-icon`.
  - `theme.css` defines on `:host` every token from spec §5.7 with neutral defaults, e.g. `--parrot-font: inherit; --parrot-text: currentColor; --parrot-text-muted: color-mix(in srgb, currentColor 60%, transparent); --parrot-surface: transparent; --parrot-surface-raised: color-mix(in srgb, currentColor 6%, transparent); --parrot-border: color-mix(in srgb, currentColor 15%, transparent); --parrot-accent: light-dark(#2563eb, #60a5fa)` (the one non-inherited default, deliberately generic blue), `--parrot-radius: 0.5rem; --parrot-gap: 0.5rem`, `:host { color-scheme: light dark; display: block; }`. Internal styles use only tokens; the token `color` of each user styles only `author` and the avatar dot.
  - Strings (i18n.ts, both languages): placeholder, send, connecting, offline, unavailable, needs token ("Chat paused, reconnecting…"), empty state, "powered by Parrot", rate-limited, too long, aria label for the log.
  - Behaviour: message list is `role="log" aria-live="polite"`; composer is a `<form>` with a labelled `<textarea>` (Enter sends, Shift+Enter newline), counter appears past 450 chars, send disabled while not `online`; text rendered with interpolation only (never `v-html`); `overflow-wrap: anywhere`; autoscroll only when already at bottom; `prefers-reduced-motion` disables the scroll animation.

- [ ] **Step 1: Write failing tests**: `registers with an open shadow root`; `forwards runtime events as composed bubbling CustomEvents` (listener on `document` receives `parrot:message` with object detail); `renders html as text and wraps long words` (message `<img src=x onerror=alert(1)>` appears as text; no `img` in shadow root); `exposes every part in CONTRACT` (query `[part~=…]`); `resolves lang from attribute, then token, then document`; `disables send while offline`; `open attribute marks messages read`; `host styles do not leak in` (a document-level `* { color: red !important }` does not change computed colour inside except through inheritance of tokens; assert `button` inside keeps its own `border-radius` from `--parrot-radius`).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(elements): add the parrot-chat element`.

### Task 8: Badge, presence, registration and the v1 contract [WC] [MFE]

**Files:**

- Create: `packages/elements/src/elements/{ParrotUnreadBadge,ParrotPresence}.ce.vue`, `packages/elements/src/{register,contract,parrot}.ts`, `packages/elements/vite.config.ts`
- Test: `packages/elements/test/{fragments,register,contract}.test.ts`, `packages/elements/test/__snapshots__/contract.test.ts.snap`

**Interfaces:**

- Produces:
  - `<parrot-unread-badge max="99">`: shows `unread` (or `99+`), `hidden` when 0, part `badge`, `aria-label` "N unread messages" (i18n).
  - `<parrot-presence layout="list|avatars">`: users from state, part `presence-item`, the user's colour on a dot only.
  - Both accept optional `token` and `server` (forwarded to `setToken`), so a page may put the token on any element.
  - `CONTRACT = { elements: { "parrot-chat": { attributes: [...], parts: [...], slots: [...] }, "parrot-unread-badge": {...}, "parrot-presence": {...} }, events: [...], tokens: [...] } as const` (exact names from spec §5.7).
  - `register(): void`: for each element, `if (customElements.get(name)) { console.warn("[parrot] already registered, keeping the first copy", { name, version: __PARROT_VERSION__ }); continue; }` then `customElements.define`. `__PARROT_VERSION__` injected by Vite `define` from `package.json`.
  - `parrot.ts` calls `register()`; Vite library mode builds `dist/parrot.js` (ES module, Vue bundled in, CSS inlined into the CE styles) and writes `dist/manifest.json` `{ version, builtAt }`.

- [ ] **Step 1: Write failing tests**: `badge follows unread and hides at zero`; `badge caps at max`; `presence lists users`; `fragments share one connection` (render chat + badge + presence, assert one socket); `second load warns and keeps the first registration` (call `register()` twice, expect one `define` per name and one warning per name); contract test `public surface v1 is unchanged` = `expect(CONTRACT).toMatchSnapshot()` plus a check that every `CONTRACT` part exists in the rendered DOM and every token appears in `theme.css`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `npm run build -w @parrot/elements` writes `dist/parrot.js`; note its gzip size in the PR description.
- [ ] **Step 5: Commit** `feat(elements): add badge, presence and the v1 contract`.

### Task 9: Release pipeline with version channels [MFE]

(Revised 2026-12-02 for static assets; spec §5.6.) This is what makes the deploy independent: hosts reference a URL, not a package.

**Files:**

- Create: `scripts/release-widget.mjs`, `scripts/check-pinned-cdn.mjs`, `.github/workflows/cdn-immutable.yml` (or a job in `ci.yml`)
- Modify: root `package.json` (script `release:widget`)
- Test: `scripts/release-widget.test.mjs`, `scripts/check-pinned-cdn.test.mjs` (Node test runner, filesystem in a temp dir)

**Interfaces:**

- Produces:
  - `release(version: string, distDir: string, cdnDir: string): Promise<void>`: refuses unless `version` matches `^\d+\.\d+\.\d+$` and equals `packages/elements/package.json` version; if `<cdnDir>/v<version>/` exists → throw "pinned versions are immutable"; copies every file in `distDir` to `v<version>/`, then replaces `v<major>/` with the same files. CLI: `npm run release:widget` builds `@parrot/elements` and calls `release(pkg.version, "packages/elements/dist", "apps/worker/cdn")`.
  - `findPinnedChanges(changedPaths: string[], pinnedOnBase: Set<string>): string[]`: returns changed/deleted paths under an existing `apps/worker/cdn/v<x.y.z>/` folder. CI runs it on PRs against `origin/main` (`git diff --name-status origin/main...HEAD`) and fails if non-empty.

- [ ] **Step 1: Write failing tests**: `refuses to overwrite a pinned version`; `copies pinned before channel`; `rejects a version that differs from package.json`; `channel folder is replaced, not merged` (stale files removed); `flags a modified pinned file`; `allows adding a new pinned folder`.
- [ ] **Step 2: Run** `node --test scripts/` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Release 1.0.0 locally**: set `packages/elements` version `1.0.0`, `npm run release:widget`, commit `apps/worker/cdn/v1.0.0` and `apps/worker/cdn/v1`. After the owner's Cloudflare checkpoint and the first deploy: `curl -sI $PARROT_URL/v1/parrot.js` shows `max-age=300`, `$PARROT_URL/v1.0.0/parrot.js` shows `immutable`, `$PARROT_URL/v1/manifest.json` reports `1.0.0`.
- [ ] **Step 6: Commit** `ci: release the widget to versioned CDN channels`.

### Task 10: Product site: landing, docs and playground [MFE host] [BFF consumer]

The site is the first host. It loads the widget from the production channel URL, exactly like Scrawl will, and uses `/demo/token` as its BFF.

**Files:**

- Create: `apps/site/{index.html,vite.config.ts,src/main.ts,src/App.vue}`, `apps/site/src/sections/{Hero,HowItWorks,Embed,ServerToken,Playground,Styling,Fragments,Events,Versions,InScrawl,Footer}.vue`, `apps/site/src/playground/{tokens.ts,presets.ts,copy-css.ts}`, `.github/workflows/deploy-site.yml`
- Test: `apps/site/test/playground.test.ts`

**Interfaces:**

- Consumes: `CONTRACT.tokens` (import from `@parrot/elements/contract` for the control list; not the bundle), `POST /demo/token`.
- Produces:
  - `VITE_PARROT_URL` (build-time; dev default `http://localhost:8787`, which is `wrangler dev`); the page injects `<script type="module" src="${VITE_PARROT_URL}/v1/parrot.js">` at runtime (dev: the local elements build served by `vite` from `packages/elements/dist`).
  - Vue must treat `parrot-*` as custom elements: `vue({ template: { compilerOptions: { isCustomElement: t => t.startsWith("parrot-") } } })`.
  - `presets: Record<"Neutral" | "Midnight" | "Paper" | "Scrawl", Partial<Record<TokenName, string>>>` (Neutral = `{}`; Scrawl values copied from Scrawl's `globals.css` palette).
  - `toCss(values: Partial<Record<TokenName, string>>): string` → `parrot-chat, parrot-unread-badge, parrot-presence {\n  --parrot-…: …;\n}`.
  - Playground: controls (colour inputs for colour tokens, text inputs otherwise) write CSS variables on the wrapper around a live `<parrot-chat open>` + `<parrot-presence>` + `<parrot-unread-badge>`; token fetched from `/demo/token` and refreshed on `parrot:token-expiring`; "Copy CSS" uses `navigator.clipboard.writeText(toCss(...))`; a line "Open this page in another tab to chat with yourself." Shows the live version from `/v1/manifest.json`.
  - All copy verbatim from spec §7, with `parrot.example` replaced by the real Worker URL. Visual design is open (owner will design later): use a plain, readable layout now; no Parrot colours leak into the widget area.
  - `vite.config.ts` `base: "/parrot/"`. Deploy workflow publishes `apps/site/dist` to Pages with `VITE_PARROT_URL=${{ vars.PARROT_URL }}`.

- [ ] **Step 1: Write failing tests**: `toCss emits only changed tokens`; `Scrawl preset only uses CONTRACT tokens`; `applying a preset sets CSS variables on the wrapper`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `npm run build -w @parrot/site` → 0.
- [ ] **Step 5: Manual check** with `wrangler dev` + `npm run dev -w @parrot/site`: two tabs chat; changing `--parrot-accent` updates the widget; Copy CSS gives valid CSS.
- [ ] **Step 6: Commit** `feat(site): add the landing page and token playground`.

### Task 11: End-to-end tests [MFE] [WC]

**Files:**

- Create: `playwright.config.ts`, `e2e/{chat,fragments,failure,isolation}.spec.ts`, `e2e/fixtures/hostile-host.html`, `e2e/fixtures/react-host/` (a minimal Vite + React page that embeds `<parrot-chat>`, proving framework independence)
- Modify: `.github/workflows/ci.yml` (job `e2e`)

**Interfaces:**

- Consumes: everything above. `webServer`: `wrangler dev --env dev` on 8787 (with `DEMO_SECRET` from `.dev.vars`), the site preview on 4173, the React host on 4174.

- [ ] **Step 1: Write the specs**: `two browsers chat in the playground`; `badge counts while the chat is closed and clears when opened` (toggle `open`); `presence shows both users and drops one on close`; `server down shows the banner and the host page stays usable` (stop routing `/ws`, host button still clickable, no uncaught page errors); `host css does not leak in` (`hostile-host.html` with `* { all: unset !important; font-size: 40px !important }` keeps the composer usable); `react host receives parrot:message events`.
- [ ] **Step 2: Run** `npm run test:e2e` → PASS (these pin behaviour already built; any failure is a bug in Tasks 3–10).
- [ ] **Step 3: Commit** `test(e2e): cover chat, fragments, failure and isolation`; add `e2e` to the required checks.

### Task 12: README and docs

**Files:**

- Modify: `README.md`, `CLAUDE.md`

- [ ] **Step 1: Write README** in the house format (badges CI/Deploy, live link `https://whaletalent.github.io/parrot/`, screenshot of the playground, stack and scripts tables) plus these sections: **Embed it** (the two-line snippet), **Contract v1** (tables of elements/attributes, events, tokens, parts, slots generated from `CONTRACT`), **Versions** (channels and immutability), **Architecture**: the three-row table "Web component / Microfrontend / BFF" from this plan, with a short diagram, **Security model** (HS256 per tenant, token in first message, origin check is defence in depth since `whaletalent.github.io` is shared, ~2 min tokens instead of revocation), **Local development** (`wrangler dev`, `.dev.vars`, site dev), **Deploy** (worker, release tag, site).
- [ ] **Step 2: Verify** `npm run format:check` → 0 and every command in the README runs.
- [ ] **Step 3: Commit** `docs: document the embed contract and the architecture`.

---

## Part B: the Scrawl repository (separate branch and PR in `whaletalent/scrawl`)

Starts after Task 9 released `v1.0.0` and Task 5 produced the Scrawl tenant secret.

### Task 13: Sign Parrot tokens in `ws-server` [BFF]

**Files:**

- Create: `apps/ws-server/src/parrot.ts`
- Modify: `apps/ws-server/src/types.ts` (`Room.instanceId: string`), `apps/ws-server/src/room-manager.ts:65-135` (`createRoom` sets `instanceId`), `apps/ws-server/src/handlers.ts:73-82` (`sendRoomState` adds `parrotToken`) and the message switch (new `case "parrot-token"`), `render.yaml` (env `PARROT_SECRET`, `sync: false`), `apps/web/src/types/game.ts` (`room-state` gains `parrotToken?: string`; new server message `parrot-token`)
- Test: `apps/ws-server/test/parrot.test.ts`

**Interfaces:**

- Produces:
  - `Room.instanceId = \`${code}-${Date.now().toString(36)}\``
  - `colorFor(playerId: string): string` → one of 8 fixed hex colours chosen by a stable hash of the id
  - `signParrotToken(room: Room, player: Player): Promise<string | null>` → `null` when `process.env.PARROT_SECRET` is unset; else HS256 JWT `{ room: room.instanceId, nick: player.nickname, color: colorFor(player.id) }` (no `lang`: the widget follows each player's own `<html lang>`), `iss: "scrawl"`, `sub: player.userId ?? \`guest:${player.id}\``, `exp: 120 s`
  - `room-state` message includes `parrotToken` (omitted when `null`); client message `{ type: "parrot-token" }` → reply `{ type: "parrot-token", token }` only if the socket's player is still in the room (else ignored).
- The game never awaits Parrot beyond signing (local, sub-millisecond); errors in signing are logged and the field omitted.

- [ ] **Step 1: Write failing tests** (existing `test/client.ts` helpers): `room-state carries a parrot token when PARROT_SECRET is set` (verify with `jose`, `iss` scrawl, `room` = `instanceId`, `exp - iat = 120`); `no parrot token without PARROT_SECRET`; `guest sub is prefixed`; `a re-created room with the same code gets a different instanceId`; `parrot-token request is refused after the player left`; `colorFor is stable`.
- [ ] **Step 2: Run** `npm test -w @scrawl/ws-server` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `npm run typecheck` → 0.
- [ ] **Step 5: Commit** `feat(ws-server): sign Parrot chat tokens for room players`. Set `PARROT_SECRET` in the Render dashboard (same value as the Worker's `TENANT_SECRET_SCRAWL`).

### Task 14: Embed Parrot in the Scrawl room [MFE host] [WC consumer]

**Files:**

- Create: `apps/web/src/lib/parrot.ts`, `apps/web/src/components/chat/room-chat.tsx`, `apps/web/src/types/parrot-elements.d.ts`
- Modify: `apps/web/src/hooks/use-game-state.ts` (keep `parrotToken`; handle `parrot-token`), `apps/web/src/app/room/room-client.tsx:225` (render `<RoomChat>` beside `<GameController>`), `apps/web/src/app/globals.css` (Scrawl `--parrot-*` values), `.github/workflows/deploy.yml` (`NEXT_PUBLIC_PARROT_URL: ${{ vars.PARROT_URL }}`)
- Test: `e2e/parrot.spec.ts` (Scrawl's Playwright suite)

**Interfaces:**

- Consumes: Task 13 messages; Parrot contract v1.
- Produces:
  - `loadParrot(): Promise<boolean>`: once per page, injects `<script type="module" src="${NEXT_PUBLIC_PARROT_URL}/v1/parrot.js">`; resolves `false` on error or 8 s timeout; never throws. Absent env → `false`.
  - `parrot-elements.d.ts`: React 19 JSX intrinsic element types for `parrot-chat` (`token`, `open`, `lang`), `parrot-unread-badge` (`max`).
  - `<RoomChat token open onToggle />`: renders nothing until `loadParrot()` is true and a token exists; a side panel (collapsible; collapsed by default on screens < 768 px) with `<parrot-chat token={token} open={open ? "" : undefined} lang={locale}>`; the toggle button holds `<parrot-unread-badge>`; listens for `parrot:token-expiring` on the element (via `ref` + `addEventListener`) and sends `{ type: "parrot-token" }` through `ws-client`; updates `token` when the reply arrives.
  - Scrawl tokens in `globals.css` under `parrot-chat, parrot-unread-badge, parrot-presence { … }` using Scrawl's existing palette and font variables (the same values as the site's "Scrawl" preset).

- [ ] **Step 1: Write the failing e2e**: `room works when Parrot is unreachable` (`NEXT_PUBLIC_PARROT_URL=http://127.0.0.1:9` build; create room, start game, no page errors, no chat panel); `chat appears in the room and two players talk` (against a local `wrangler dev` of Parrot with the scrawl tenant secret from env; skip with a clear message when `PARROT_E2E_URL` is unset).
- [ ] **Step 2: Run** `npm run test:e2e` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `npm run typecheck && npm run lint` → 0.
- [ ] **Step 5: Commit** `feat(web): add the Parrot chat to rooms`. Set repository variable `PARROT_URL` in `whaletalent/scrawl`; after deploy, check a real room in production with two browsers.

---

## Done when

- `https://whaletalent.github.io/parrot/` shows the landing with a working playground loading `/v1/parrot.js` from the Worker.
- Every Scrawl room in production has the chat, styled with Scrawl's tokens; Scrawl works with Parrot down.
- Releasing `v1.0.1` (tag only, no Scrawl or site deploy) changes what both hosts load within 5 minutes; `/v1.0.0/` still serves the old file.
- CI green in both repos, including `e2e`.
