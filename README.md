# Parrot

A realtime chat you embed in any page as web components, loaded at runtime from a Cloudflare Worker: one script tag, no npm, no host build.

[![CI](https://github.com/whaletalent/parrot/actions/workflows/ci.yml/badge.svg)](https://github.com/whaletalent/parrot/actions/workflows/ci.yml)
[![Deploy site](https://github.com/whaletalent/parrot/actions/workflows/deploy-site.yml/badge.svg)](https://github.com/whaletalent/parrot/actions/workflows/deploy-site.yml)
[![Deploy worker](https://github.com/whaletalent/parrot/actions/workflows/deploy-worker.yml/badge.svg)](https://github.com/whaletalent/parrot/actions/workflows/deploy-worker.yml)

**▶ Live: https://whaletalent.github.io/parrot/**

![The Parrot playground: theme presets and token controls on the left, a live chat room on the right](docs/screenshot.png)

## What it is

Parrot is a chat that other products embed as a microfrontend. A host page loads one script from Parrot's URL and places `<parrot-chat>` (and optionally `<parrot-unread-badge>` and `<parrot-presence>`). Parrot owns the UI, the behaviour, the backend and the deploy; hosts get a small, frozen contract instead of internals, and ship a new Parrot version without redeploying anything.

- **Looks like the host.** There are no Parrot brand colours: hosts theme the widget with CSS custom properties, `::part()` and slots.
- **Several fragments, one connection.** The chat, the badge and the presence list can sit in different places of the layout and share one runtime and one WebSocket.
- **Framework independent.** Built with Vue, but the host only sees standard DOM: attributes in, DOM events out. It works in React, Vue or plain HTML.
- **Trust comes from the host's server.** The host signs who the user is and which room they are in; Parrot never trusts the browser for identity.
- **Fails quietly.** If Parrot is down, the widget shows a banner and emits events; it never throws into the host page.

Scrawl integration: planned.

## Embed it

```html
<script
  type="module"
  src="https://parrot.<your-subdomain>.workers.dev/v1/parrot.js"
></script>
<parrot-chat token="eyJhbGciOi…" open></parrot-chat>
```

`token` is a short-lived JWT your server signs (see [Security model](#security-model)). The widget derives its server URL from the script URL; the `server` attribute overrides it. The Worker URL above is a placeholder: the real one is set through the `PARROT_URL` repository variable (see [Deploy](#deploy)).

Listen to what happens with DOM events:

```js
document.addEventListener("parrot:unread", (e) => {
  console.log(e.target.localName, e.detail); // "parrot-chat", 3
});
```

Things worth knowing:

- Every element forwards the runtime events (`parrot:ready`, `parrot:message`, `parrot:unread`, `parrot:presence`, `parrot:status`, `parrot:error`; `parrot:token-expiring` only comes from `<parrot-chat>`). The events bubble and are composed, so a page with several Parrot elements receives each event once per element at `document` level. Filter by `event.target`.
- `open` controls read receipts. `""`, `"true"` and `"open"` mean open; `"false"` or no attribute means closed. Messages count as read only while the chat is open and the tab is visible.
- Theme tokens are CSS custom properties, so you can set them on the element or on any ancestor.
- One room per page: the first element that gets a `token` starts the connection and the others attach to it.

## Contract v1

The public surface is frozen: v1 may add to it, never remove or rename. Breaking changes need `v2`. These tables are generated from `CONTRACT` in `packages/elements/src/contract.ts` by `scripts/contract-docs.mjs`, and a test fails if they drift.

<!-- contract:start -->

#### Elements

| Element                 | Attributes                        | Parts                                                                                                                                         | Slots                          |
| ----------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `<parrot-chat>`         | `token`, `open`, `lang`, `server` | `header`, `messages`, `message`, `message-own`, `author`, `text`, `time`, `composer`, `input`, `send-button`, `banner`, `empty`, `powered-by` | `header`, `empty`, `send-icon` |
| `<parrot-unread-badge>` | `max`, `token`, `server`          | `badge`                                                                                                                                       | none                           |
| `<parrot-presence>`     | `layout`, `token`, `server`       | `presence-item`                                                                                                                               | none                           |

#### Events

| Event                   | `detail`            | When                                                               |
| ----------------------- | ------------------- | ------------------------------------------------------------------ |
| `parrot:ready`          | `{ you, users }`    | The room accepted the token.                                       |
| `parrot:message`        | the message         | A message arrived (also your own).                                 |
| `parrot:unread`         | number              | The unread count changed.                                          |
| `parrot:presence`       | users array         | Someone joined or left.                                            |
| `parrot:status`         | a status below      | The connection status changed.                                     |
| `parrot:error`          | `{ code, message }` | Something failed; the widget shows a banner and keeps running.     |
| `parrot:token-expiring` | `{ exp }`           | About 60 s before `exp` (`parrot-chat` only): set a fresh `token`. |

#### Statuses

| Status        | Meaning                                                      |
| ------------- | ------------------------------------------------------------ |
| `idle`        | No token yet.                                                |
| `connecting`  | Opening the socket.                                          |
| `online`      | Connected and authenticated.                                 |
| `offline`     | Connection lost; retrying with backoff.                      |
| `unavailable` | Unrecoverable without new input (for example a closed room). |
| `needs-token` | The token was rejected or has expired.                       |

#### Theme tokens

`--parrot-font`, `--parrot-font-size`, `--parrot-text`, `--parrot-text-muted`, `--parrot-surface`, `--parrot-surface-raised`, `--parrot-border`, `--parrot-accent`, `--parrot-accent-text`, `--parrot-own-bubble`, `--parrot-other-bubble`, `--parrot-radius`, `--parrot-gap`, `--parrot-shadow`, `--parrot-focus-ring`, `--parrot-danger`.

<!-- contract:end -->

## Versions

The bundle is served by the Worker from two kinds of path:

| Path                | What it is                                          | Cache                                 |
| ------------------- | --------------------------------------------------- | ------------------------------------- |
| `/v1/parrot.js`     | The channel: always the newest release of major `1` | `public, max-age=300`                 |
| `/v1.0.0/parrot.js` | Pinned: one release, never modified                 | `public, max-age=31536000, immutable` |
| `/v1/manifest.json` | `{ version, builtAt }` of the channel               | `public, max-age=300`                 |

Use the channel to get fixes automatically, or pin a version for a frozen build. Pinned folders are immutable (CI fails any change under an existing `apps/worker/cdn/v<x.y.z>/`), and the channel never downgrades.

## Architecture

| Concept           | What it means here                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Web component** | Browser-native custom elements with shadow DOM: `<parrot-chat>`, `<parrot-unread-badge>`, `<parrot-presence>`. Isolation of styles both ways, attributes as input, bubbling composed `CustomEvent`s as output, CSS custom properties, `::part()` and `<slot>` as the styling surface. Built with Vue `defineCustomElement`, but the host only sees standard DOM. |
| **Microfrontend** | A slice of UI owned and deployed by another team, composed into the host at runtime: loaded by URL (no npm, no host build), version channels (`/v1/` vs `/v1.x.y/`) deployed independently, a frozen contract with a snapshot test, several fragments sharing one runtime singleton, failure isolation, and its own backend.                                     |
| **BFF**           | A backend shaped for one frontend, holding what the browser can't. The Worker is the widget's own backend (a protocol shaped for the widget); `POST /demo/token` is the static site's BFF, signing tokens the site cannot hold a secret for; a host's own server plays the BFF role for the token exchange. No separate BFF service is built.                    |

```
Host page (any origin)
  <script type="module" src="https://<worker>/v1/parrot.js">
  <parrot-unread-badge>    <parrot-chat token="…">    <parrot-presence>
          \________________________|________________________/
                 one shared runtime (module singleton)
                                   | WebSocket (JSON)
Cloudflare Worker   /ws                -> origin check -> RoomDO("<tenant>:<room>")
                    /v1/*, /v1.x.y/*   -> static assets (the released bundles)
                    /demo/token        -> tokens for the playground tenant
Host server signs the JWT with the tenant secret
```

| Folder              | Package            | What it holds                                                           |
| ------------------- | ------------------ | ----------------------------------------------------------------------- |
| `packages/protocol` | `@parrot/protocol` | Message types, limits, validators and JWT claim types, shared           |
| `packages/elements` | `@parrot/elements` | The Vue custom elements, the shared runtime and the contract            |
| `apps/worker`       | `@parrot/worker`   | Worker, `RoomDO` Durable Object (SQLite) and the bundle routes          |
| `apps/site`         | `@parrot/site`     | Landing page, docs and playground, static on GitHub Pages               |
| `e2e`               | (root)             | Playwright: two browsers chatting, fragments, failure states, isolation |

Rooms are Durable Objects (WebSocket Hibernation API) keyed by `<tenant>:<room>`; they keep the last 50 messages and each user's read position, and delete themselves 24 hours after the last activity. Design notes: `docs/superpowers/specs/2026-12-02-parrot-microfrontend-design.md`.

## Security model

- **HS256 per tenant.** Each tenant has its own secret in Worker config (`TENANT_SECRET_<ID>`); the host's server signs the JWT (`iss`, `room`, `sub`, `nick`, `color`).
- **The token never goes in a URL.** The socket is `/ws?tenant=<id>&room=<room>` (neither is secret; they pick the Durable Object) and the token travels in the first WebSocket message, which must arrive within 5 seconds.
- **Short tokens instead of revocation.** Tokens live about 2 minutes; the widget fires `parrot:token-expiring` 60 s before `exp` so the host can re-sign. The server closes the socket when `exp` passes, so someone who left the host loses chat within minutes without a revocation channel.
- **The origin check is defence in depth.** The Worker rejects upgrades from origins a tenant does not list, which keeps other websites out. It is not tenant separation: every `whaletalent.github.io` site shares one origin. The per-tenant secret is what separates tenants.
- **Limits.** Frames are capped at 4096 bytes and each user may send 5 messages per 5 seconds.
- **The playground is public and anonymous.** `POST /demo/token` is rate limited per IP.

## Tech stack

| Layer   | Tools                                                                            |
| ------- | -------------------------------------------------------------------------------- |
| Widget  | Vue 3 `defineCustomElement`, shadow DOM, Vite library mode                       |
| Backend | Cloudflare Workers, Durable Objects (SQLite, hibernation), static assets, `jose` |
| Site    | Vite, Vue 3, GitHub Pages                                                        |
| Tooling | TypeScript (strict), ESLint, Prettier, Vitest, Playwright, GitHub Actions        |

## Local development

Requires Node 24 (`nvm use`).

```bash
npm ci
cp apps/worker/.dev.vars.example apps/worker/.dev.vars   # local secrets, gitignored
npm run dev -w @parrot/worker    # wrangler dev --env dev on http://localhost:8787
npm run dev -w @parrot/site      # in another terminal; talks to :8787 by default
```

`wrangler dev` serves the committed releases under `apps/worker/cdn`. To try a local change to the widget, use `npm run test:e2e`, which builds the current elements bundle and serves it as `v1`.

```bash
npm test                # unit tests (protocol, elements, worker, site, scripts)
npx playwright install chromium   # once
npm run test:e2e        # real browsers against wrangler dev, the site and fixtures
```

| Script                   | What it does                                           |
| ------------------------ | ------------------------------------------------------ |
| `npm run build`          | Build every workspace                                  |
| `npm run lint`           | ESLint                                                 |
| `npm run format`         | Format with Prettier                                   |
| `npm run format:check`   | Check formatting (CI)                                  |
| `npm run typecheck`      | TypeScript, no emit                                    |
| `npm test`               | Unit tests                                             |
| `npm run test:e2e`       | Playwright end-to-end tests                            |
| `npm run release:widget` | Build the widget and publish it into `apps/worker/cdn` |

After changing `contract.ts`, refresh the tables above with `node scripts/contract-docs.mjs --write`.

## Deploy

One-time setup:

1. Set the Worker secrets: `npx wrangler secret put DEMO_SECRET` and `npx wrangler secret put TENANT_SECRET_SCRAWL` (from `apps/worker`). `DEMO_SECRET` is the secret of the `playground` tenant, used by `/demo/token`.
2. Add the GitHub repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. After the first Worker deploy, set the repository variable `PARROT_URL` to the Worker URL (`https://parrot.<your-subdomain>.workers.dev`). The site build fails without it.
4. In the repository settings, set Pages source to GitHub Actions.

Then:

- **Worker:** a push to `main` that touches `apps/worker/**` or `packages/protocol/**` runs `deploy-worker.yml`, which tests and runs `wrangler deploy`. That also publishes the bundles.
- **Site:** a push to `main` that touches `apps/site/**` runs `deploy-site.yml`.
- **Release a widget version:** bump the version in `packages/elements/package.json`, run `npm run release:widget`, commit `apps/worker/cdn/v<x.y.z>` and `apps/worker/cdn/v<major>`, and merge. The Worker deploy publishes it.

## License

[MIT](LICENSE)
