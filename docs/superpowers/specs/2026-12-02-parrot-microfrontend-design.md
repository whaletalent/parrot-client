# Parrot as an embeddable chat microfrontend: design

Date: 2026-12-02. Status: awaiting owner approval.
Supersedes `docs/plans/2026-12-01-cloudflare-worker.md` (that plan kept Vuetify and a single room; its
infrastructure idea and protocol table are carried forward here).

## 1. Intent and why

Parrot today is a single-room Vue + Vuetify chat with an Express + Socket.IO server. It becomes a
**chat that other products embed at runtime as web components**: a host page loads one script from
Parrot's URL, places `<parrot-chat>` (and optional smaller pieces), and gets a realtime chat room
that looks like the host, not like Parrot.

This is a **portfolio project**. What it has to demonstrate, in order of weight:

1. **Microfrontend integration through web components**: runtime loading by URL, independent deploy
   (Parrot ships, every host updates without redeploying), version channels, shadow DOM isolation, a
   small explicit contract (attributes in, DOM events out, theme tokens), framework independence (a
   Vue-built widget inside a React/Next host).
2. **Several fragments sharing one runtime**: the chat, an unread badge and a presence list can sit in
   different places of the host layout and share one connection and one state.
3. **Trust between services**: the host's server signs who the user is and which room they are in;
   Parrot never trusts the browser for identity.
4. **A design contract instead of a fixed design**: no Parrot brand colours in the widget; the host
   styles it through tokens, parts and slots.

The first real host is **Scrawl** (`whaletalent/scrawl`): every Scrawl room gets a "powered by
Parrot" chat, signed by Scrawl's `ws-server` and styled with Scrawl's look.

The focus is deliberately **microfrontend, not library/SDK**: Parrot's team owns the UI, behaviour
and deploy; hosts get a contract, not internals.

## 2. Goals, non-goals, anti-goals

**Goals**

- One script URL, loaded at runtime, no install or build step for hosts.
- Custom elements: `<parrot-chat>`, `<parrot-unread-badge>`, `<parrot-presence>`.
- Shadow DOM on every element.
- Contract: attributes in, `CustomEvent`s out, CSS custom properties + `::part()` + slots for styling.
- Version channels by URL: `/v1/parrot.js` (moving, compatible updates) and `/v1.x.y/parrot.js`
  (immutable).
- Multi-room, multi-tenant server; identity only from a host-signed JWT.
- Neutral defaults: unstyled Parrot inherits the host's font and colours and follows light/dark.
- A product site (landing that doubles as short docs) with a live token playground.
- Scrawl integration in production.
- Widget UI in English and Brazilian Portuguese.

**Non-goals** (out of scope for this project)

- npm packages, a public headless/core API, framework wrappers (`@parrot/react`), render functions
  such as `renderMessage`. (That is the library path, explicitly not chosen.)
- Accounts or login inside Parrot; moderation tools; file/image messages; DMs; typing indicators;
  reactions; message editing/deleting.
- A tenant admin panel or tenant database; tenants are configuration.
- More than one room per page.
- A standalone Parrot chat app (the old Vuetify app is retired; the site's playground is the demo).

**Anti-goals** (failure even if it technically works)

- Parrot breaking or slowing the host: a Parrot outage, slow CDN or bad token must leave the host
  page fully working, with the widget in a visible "chat unavailable" state at worst.
- Parrot's brand leaking into the host: no hardcoded Parrot colours, logos or fonts inside the
  widget (a small optional "powered by Parrot" line is fine and can be hidden via a part).
- Identity spoofing: a client choosing its own nick, colour or room.
- Host CSS breaking the widget, or widget CSS leaking into the host.
- Scrawl's game depending on Parrot: the game must not wait on, or fail because of, the chat.

## 3. Constraints

- Owner's house standard for personal repos (as in `jabuti`, `scrawl`, `gymward`; base files in the
  local `~/Work/Pessoal/.github/templates`): public repo under `whaletalent`, MIT, Node 24
  (`.nvmrc`), Prettier, ESLint flat config + eslint-config-prettier, Dependabot (monthly, grouped,
  `chore` prefix), `ci.yml` (lint, format:check, typecheck, test, build), `deploy.yml`, Conventional
  Commits, branch + PR + merge commit, `main` default branch.
- Commits authored as the repo's configured identity (the whaletalent noreply address).
- Free tiers only: Cloudflare (Workers, Durable Objects, Workers static assets) and GitHub Pages. No
  payment method on the Cloudflare account (R2 asks for one, so it is not used).
- Scrawl's web app is a **static Next export on GitHub Pages** (no server routes). Its only backend
  is `apps/ws-server` on Render (Node, `ws`, `jose`, Supabase JWT verification). Players can be
  guests without accounts.
- Vue 3 stays the widget framework (chosen by the owner). Vuetify and Socket.IO are removed.
- TypeScript everywhere.

## 4. Approaches considered

|                | Approach                                                                                                                           | Trade-offs                                                                                                                                                                                                                                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A (chosen)** | **Cloudflare Worker + one Durable Object per room**; widget bundle served by the same Worker (static assets); site on GitHub Pages | Rooms are isolated by construction (`idFromName("<tenant>:<room>")`); hibernation means idle rooms cost nothing and wake in milliseconds (no cold start inside a Scrawl match); pinned versions stay immutable (versioned folders, guarded by CI). Costs: a Cloudflare account, Workers-specific code, local testing through `wrangler dev`. |
| B              | Node server (Socket.IO or `ws`) on Render, like Scrawl                                                                             | Familiar stack. But the free tier sleeps: the first chat after ~15 idle minutes waits up to a minute, inside a live game. In-memory rooms. Immutable old bundle versions on Pages need builds accumulated on a branch.                                                                                                                       |
| C              | Both: Node locally + Worker in production with a shared protocol (the 2026-12-01 plan)                                             | Two servers to keep identical. `wrangler dev` already runs the Worker locally, so the Node server adds nothing.                                                                                                                                                                                                                              |

Also considered and dropped early: **Lit** instead of Vue (smaller bundle, ~6 KB vs ~35 KB gzip of Vue
runtime, but "a Vue widget inside a React host" is the framework-independence story the project is
for); **library/SDK shape** (owner chose microfrontend focus); **room-key auth without the host
signing** (anyone with the link joins under any name).

Owner's decisions: approach A; host-signed JWT via Scrawl's `ws-server`; Vue; full redesign without
Vuetify; product page with live token playground and a landing that works as short docs.

## 5. Architecture

### 5.1 Repository layout (npm workspaces monorepo, renamed from a single app)

```
packages/protocol/   TS: message types, limits, validators, JWT claim types. Zero runtime deps.
apps/worker/         Cloudflare Worker + RoomDO (Durable Object) + CDN route. Uses jose.
packages/elements/   Vue 3 custom elements, built in Vite library mode into one ES module.
apps/site/           Landing + docs + playground. Vite + Vue, static, deployed to GitHub Pages.
e2e/                 Playwright: two browsers chatting, fragments, failure states, contract checks.
```

`server.js`, `src/` (old Vuetify app), Socket.IO, Express and Vuetify are deleted.

The GitHub repository is renamed from `whaletalent/parrot-client` to `whaletalent/parrot` (owner's
decision); the site is served at `https://whaletalent.github.io/parrot/` and GitHub redirects the
old name. The local folder and the SSH remote are updated to match.

### 5.2 Runtime overview

```
Host page (e.g. Scrawl, static on Pages)
  <script type="module" src="https://<parrot-cdn>/v1/parrot.js">
  <parrot-unread-badge>      <parrot-chat token="…">      <parrot-presence>
          \_________________________|_________________________/
                     one shared runtime (module singleton)
                                   | WebSocket (JSON)
Cloudflare Worker  /ws  -> verify origin -> RoomDO("<tenant>:<room>")
                   /v1/*, /v1.x.y/* -> Worker static assets (bundle files)
                   /demo/token -> tokens for the site's playground tenant
Host server (Scrawl ws-server) signs the JWT with the tenant secret
```

**Where a BFF appears (named in the README, no extra service):** the Worker is the microfrontend's
own backend, shaped only for the widget (a vertical slice: Parrot owns UI + backend + deploy), and
`/demo/token` is a backend-for-frontend for the static site, holding the secret it cannot.
On the host side, Scrawl's `ws-server` plays the BFF role for the token exchange: it translates a
Scrawl identity into a Parrot token. No separate BFF service is built.

### 5.3 Tenants and tokens

- Tenants live in Worker config: a `TENANTS` JSON var, e.g.
  `{"scrawl":{"origins":["https://whaletalent.github.io"]},"playground":{"origins":[…]}}`, and one
  secret per tenant (`TENANT_SECRET_SCRAWL`, …) set with `wrangler secret put`.
- JWT: **HS256**, `iss` = tenant id, `exp` ≤ 5 minutes (hosts use ~2), claims:
  `room` (string, ≤ 64 chars; must identify one room _instance_, see below), `sub` (stable user id within the tenant), `nick` (1–40), `color`
  (CSS colour string, validated), optional `lang`.
- **Room instances, not reusable codes**: hosts must put a value in `room` that is never reused for
  a different conversation. Scrawl's 5-character room codes can be reused after a room closes, so
  Scrawl sends `<code>-<creation timestamp or uuid>` (minted by `ws-server` when the room is
  created), never the bare code. Otherwise a new match could see an old match's history.
- **Short tokens enforce leaving**: the Durable Object closes a socket when its token's `exp` passes
  without a refresh (an alarm/timer per socket, kept in the attachment). Hosts only re-sign while the
  user is still in their room, so a player who left Scrawl loses chat and presence within ~2 min.
  This avoids a server-to-server revocation channel. (Call; a revoke endpoint is a non-goal.)
- The socket URL is `/ws?tenant=<id>&room=<room>` (neither is secret; they pick the Durable Object,
  and the browser reads them from the token payload without verifying it). The Worker rejects the
  upgrade (403) if the tenant is unknown or the `Origin` is not in that tenant's origins. The first
  message must be `auth` within 5 s; the Durable Object verifies signature, `exp`, and that the
  token's `iss` and `room` match the URL; otherwise it closes (4001 auth failed, 4005 wrong room).
- **Origin checks are defence in depth, not tenant separation**: all `whaletalent.github.io` sites
  share one origin (Scrawl and the Parrot site included), so the origin check only keeps other
  websites out. The per-tenant HS256 secret is what separates tenants. Stated in the docs.
- Token never goes in the URL (avoids logs). It travels in the first `auth` message.
- Refresh: the runtime fires `parrot:token-expiring` 60 s before `exp`; the host sets a new `token`
  attribute; the runtime sends `auth` again on the open socket. Identity claims must match the
  previous token (`sub`, `room`), or the server closes the socket.
- **Playground tenant**: the static site cannot sign tokens, so the Worker exposes
  `POST /demo/token`, which issues a token for tenant `playground`, room `playground-<n>` with a
  random friendly nick and colour. Rate limited per IP (Workers rate-limit binding, or a counter in
  a DO). Playground rooms are public and anonymous; that is acceptable and stated on the page.

### 5.4 Protocol (`packages/protocol`)

JSON text frames, `{ type, ...payload }`. Limits: message 1–500 characters (call: raised from 225),
nick 1–40, room id ≤ 64, history 50 messages.

| From   | type              | payload                                 | Meaning                                                        |
| ------ | ----------------- | --------------------------------------- | -------------------------------------------------------------- |
| client | `auth`            | `token`                                 | first message on connect, and on refresh                       |
| client | `message`         | `text`, `clientId`                      | send a message (`clientId` lets the sender match its echo)     |
| client | `read`            | `upTo` (message id)                     | marks messages read, drives the unread count across reconnects |
| server | `welcome`         | `you`, `users[]`, `history[]`, `unread` | after a valid `auth`                                           |
| server | `joined` / `left` | `user` / `userId`                       | presence changes                                               |
| server | `message`         | `id`, `user`, `text`, `ts`, `clientId?` | a message for the room                                         |
| server | `error`           | `code`, `message`                       | `auth_failed`, `token_expired`, `rate_limited`, `too_long`, …  |

A user with two tabs is one presence entry (keyed by `sub`).
Server-side rate limit: 5 messages per 5 s per `sub`, beyond that `rate_limited`.
Validation functions are shared by the Worker and the elements and covered by unit tests.

### 5.5 RoomDO (Durable Object)

- One instance per `"<tenant>:<room>"`, using the WebSocket Hibernation API (`acceptWebSocket`,
  `webSocketMessage`, `webSocketClose`); each socket's user lives in its attachment so presence
  survives hibernation.
- SQLite-backed storage keeps the last 50 messages and each `sub`'s last read id. An alarm deletes
  the room's storage 24 h after the last activity. (Call: gives late joiners context in a Scrawl
  match without becoming a message archive.)
- Free-tier limits of Durable Objects, SQLite storage and Workers static assets must be checked at implementation time.

### 5.6 CDN and versioning

(Revised 2026-12-02: R2 replaced by Workers static assets, because R2 requires a payment method and the
owner does not want one on the account.)

- Every released bundle lives in the repo at `apps/worker/cdn/v<x.y.z>/` (pinned, never modified after
  release) and `apps/worker/cdn/v<major>/` (a copy of the newest release in that major). The Worker
  deploys this folder as static assets (`[assets] directory = "./cdn", binding = "ASSETS"`,
  `run_worker_first = true`) and serves `/v1/*` and `/v<x.y.z>/*` through its own route, so it sets the
  headers itself. Serving the bundle from the same origin as `/ws` matters: the widget derives its
  server URL from `import.meta.url`.
- Release flow: bump `packages/elements` version, run the release script, which builds and copies
  `dist/` into `cdn/v<x.y.z>/` (fails if the folder exists) and then into `cdn/v<major>/`; commit; merge;
  the Worker deploy publishes it.
- Immutability is enforced by CI: a check fails any PR that modifies or deletes a file under an existing
  `cdn/v<x.y.z>/` folder on `main`.
- Cache headers: pinned paths `public, max-age=31536000, immutable`; channel paths
  `public, max-age=300`. CORS `*` for the bundle (it is public code).
- A `/v1/manifest.json` with `{ version, builtAt }` so the site and hosts can show the live version.
- Breaking changes to the contract (attribute, event, part or token renamed or removed) require `v2/`.

### 5.7 Elements (`packages/elements`)

Built with Vue's `defineCustomElement` and `.ce.vue` files (styles injected into each shadow root),
Vite library mode, one ES module plus lazily split chunks if useful. Registration guards against
double loading (`customElements.get` first; if another Parrot version already registered, the
second one logs a warning and does nothing).

**Shared runtime**: a module-level singleton holds the socket, state (users, messages, unread, status)
and reconnect logic (exponential backoff capped at ~10 s, re-`auth` on reconnect). Vue reactivity is
shared because all elements come from the same module. The first element that receives a `token`
starts the connection; elements without a token attach to it. One room per page.

**Contract (v1)**

| Element               | Attributes                                                                                                                                                                                      | Notes                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `parrot-chat`         | `token`, `open` (boolean; the host sets it while the chat is visible to the user), `lang` (`en`, `pt-BR`; defaults to the host's `<html lang>`), `server` (optional override of the Worker URL) | Message list, composer, connection banner |
| `parrot-unread-badge` | `max` (default 99)                                                                                                                                                                              | Hidden when zero                          |
| `parrot-presence`     | `layout` (`list` / `avatars`)                                                                                                                                                                   | Who is online                             |

Reading: messages count as read only while `parrot-chat` has `open` **and**
`document.visibilityState === "visible"`; then the runtime sends `read` with the newest id. Without
`open` the chat is assumed closed (hosts that always show the chat set `open` permanently). Explicit
attribute chosen over auto-detection (IntersectionObserver) because a frozen v1 contract can add but
not take away.

Events (all `bubbles: true, composed: true`, dispatched from the element): `parrot:ready`,
`parrot:message` (`detail`: message), `parrot:unread` (`detail`: count), `parrot:presence`,
`parrot:status` (`connecting` / `online` / `offline` / `unavailable`), `parrot:error`,
`parrot:token-expiring`.

Theme tokens (CSS custom properties, read through the shadow boundary), with neutral defaults built
from `inherit`, `currentColor`, `color-mix()` and `light-dark()`:
`--parrot-font`, `--parrot-font-size`, `--parrot-text`, `--parrot-text-muted`, `--parrot-surface`,
`--parrot-surface-raised`, `--parrot-border`, `--parrot-accent`, `--parrot-accent-text`,
`--parrot-own-bubble`, `--parrot-other-bubble`, `--parrot-radius`, `--parrot-gap`,
`--parrot-shadow`, `--parrot-focus-ring`, `--parrot-danger`.
The user's colour from the token is used only for their name/avatar accent, never for surfaces.

Parts: `header`, `messages`, `message`, `message-own`, `author`, `text`, `time`, `composer`, `input`,
`send-button`, `banner`, `empty`, `powered-by`, `badge`, `presence-item`.
Slots: `header`, `empty`, `send-icon`.

Failure behaviour: if the server is unreachable or the token is invalid, the widget shows its banner
state and emits `parrot:status` / `parrot:error`; it never throws into the host, never blocks the
main thread for long and never shows a browser dialog.

Accessibility: the message list is an `aria-live="polite"` log, composer is a labelled form, full
keyboard use, visible focus ring via `--parrot-focus-ring`, respects `prefers-reduced-motion`.

### 5.8 Product site (`apps/site`)

Static Vite + Vue site on GitHub Pages. It loads the widget **from the production CDN channel URL**
(dogfooding the real integration; in development from the local build). Sections and copy are in
§7. The playground: the widget on the right with a demo token from `/demo/token`, controls on the
left for every token, four presets (Neutral, Midnight, Paper, Scrawl), "Copy CSS", and a second
iframe-free "other tab" hint so a visitor can open the page twice and chat with themselves.
Visual design is **left open**: the owner will decide it later (mockups were declined for now).
Site language: English (call; can become EN/PT like Scrawl).

### 5.9 Scrawl integration (changes in `whaletalent/scrawl`)

- `apps/ws-server`: new env `PARROT_SECRET` (and `PARROT_TENANT=scrawl`); when a player joins or
  rejoins a room, sign a Parrot JWT (`room` = Scrawl room instance id `<code>-<created>`, `sub` =
  account id or guest id, `nick` from the player, `color` derived deterministically from the player
  id, since Scrawl players have no colour field) with `jose` and include it in the room state sent to that player;
  re-sign on request when the widget emits `parrot:token-expiring`. If `PARROT_SECRET` is unset, no
  token is sent and the chat is simply absent.
- `apps/web`: load the script with the URL from a build-time variable (e.g. `NEXT_PUBLIC_PARROT_URL`,
  set as a repository variable like `WS_URL`); in the room page render `<parrot-chat>` in a side
  panel (collapsible on phones, toggling `open`) and `<parrot-unread-badge>` on its toggle; Scrawl's theme sets the
  `--parrot-*` tokens. React 19 custom element support handles attributes and events.
- The game never awaits the chat; script load failure is ignored by the game.
- Scrawl's Playwright suite gets one test that the room page still works with the Parrot URL
  pointing at an unreachable host.

## 6. Testing and quality

- `packages/protocol`: unit tests (Vitest) for every validator and limit.
- `apps/worker`: tests with `@cloudflare/vitest-pool-workers`: auth success/failure, wrong origin,
  expired token, refresh with mismatched `sub`, room isolation between tenants and rooms, history
  cap, rate limit, hibernation round-trip, CDN headers and immutable upload rule.
- `packages/elements`: component tests (Vitest + jsdom/happy-dom) for state, events and the shared
  runtime; a **contract test** that snapshots the v1 public surface (element names, attributes,
  events, parts, tokens, slots) so a breaking change fails CI unless the major version changes.
- `e2e/` (Playwright against `wrangler dev` + the site): two browsers chat; badge counts unread
  while the chat is collapsed; presence updates; server down shows the banner and the host page
  stays usable; host CSS does not leak in (a hostile host stylesheet fixture).
- Repo standard CI (`lint`, `format:check`, `typecheck`, `test`, `build`) plus an `e2e` job.

## 7. Landing page copy (draft, English)

**Hero**

> # A chat room for your app, in one tag.
>
> Parrot is a realtime chat you drop into any page. It loads at runtime, lives in its own shadow
> DOM, and wears your design, not ours.
> [Try the playground] [Read the docs ↓]

**How it works**

> **1. Load it.** One script from our CDN. No install, no build step, any framework.
> **2. Sign a token.** Your server says who the user is and which room they're in. Parrot trusts the
> signature, never the browser.
> **3. Place it.** Put `<parrot-chat>` where the chat goes. Add a badge or a who's-online list
> anywhere else; they share one connection.

**Embed**

```html
<script type="module" src="https://parrot.example/v1/parrot.js"></script>
<parrot-chat token="eyJhbGciOi…"></parrot-chat>
```

> That's the whole integration on the page. The rest happens on your server.

**Sign the token on your server**

```js
const token = await new SignJWT({
  room: "match-42",
  nick: "Ana",
  color: "#e4572e",
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuer("your-tenant")
  .setSubject("user-123")
  .setIssuedAt()
  .setExpirationTime("2m")
  .sign(secret);
```

> Name, colour and room come only from this token. Tokens are short-lived; when one is about to
> expire, Parrot fires `parrot:token-expiring` and you hand it a fresh one.

**Playground**

> ## Make it yours
>
> Every colour, radius, font and gap is a CSS custom property. Change one and the chat below
> updates. Copy the CSS when it looks right.
> [Presets: Neutral · Midnight · Paper · Scrawl] [Copy CSS]

**Three ways to style it**

> **Tokens** for the system: `--parrot-accent`, `--parrot-surface`, `--parrot-radius`,
> `--parrot-font`…
> **Parts** for any single piece: `parrot-chat::part(message) { … }`
> **Slots** to swap fixed pieces for your own markup: the header, the empty state, the send icon.
> With no styling at all, Parrot inherits your page's font and colours and follows light and dark
> mode.

**Pieces, not a box**

> `<parrot-chat>` · `<parrot-unread-badge>` · `<parrot-presence>`
> Put the badge in your header and the chat in a side panel. Every piece on the page shares one
> socket and one state.

**Talk back**

> Parrot reports to your page with DOM events: `parrot:message`, `parrot:unread`, `parrot:ready`,
> `parrot:error`, `parrot:token-expiring`. Listen to them like any other event.

**Ship without asking**

> `/v1/parrot.js` gets every compatible update the moment we deploy it. Pin `/v1.4.2/parrot.js` if
> you'd rather choose when. Breaking changes only ever arrive under `/v2/`.

**Running in Scrawl**

> Every Scrawl room has a Parrot chat, signed by Scrawl's game server and styled with Scrawl's
> tokens. Same script as this page.
> [Open Scrawl]

**Footer**

> Parrot · MIT · [GitHub] · Built with Vue, rendered as web components.

The placeholder domain `parrot.example` is replaced by the real Worker URL.

## 8. Builder's calls (decided here, open to the owner's correction)

- HS256 shared secret per tenant; tenants as Worker config, no tenant DB.
- Token sent in the first `auth` message, never in the URL.
- Tokens live ~2 min (max 5) and the server drops sockets at expiry: leaving the host room ends chat
  access without a revocation endpoint.
- `room` claim is a room instance id; Scrawl sends `<code>-<created>`.
- `open` attribute drives read state; no auto-detection.
- Scrawl chat colour derived from the player id.
- Origin checks are defence in depth; secrets separate tenants.
- Worker on the free `*.workers.dev` URL (no custom domain, per free-tiers constraint).
- Last 50 messages kept per room, deleted 24 h after last activity.
- Message limit raised to 500 characters.
- One room per page; first element with a `token` starts the shared connection.
- Site in English; loads the widget from the production channel URL.
- Repo renamed to `parrot`; repo standard applied (rename `master` → `main`, CI, Dependabot, rulesets).

## 9. Left to the builder

- Exact visual design of the widget's neutral default and of the site (owner will design the site
  later; the widget default must stay brand-free).
- Bundle splitting, exact backoff numbers.
- Internal file structure of each package.
- How the Worker rate-limits `/demo/token` (binding or DO counter).
