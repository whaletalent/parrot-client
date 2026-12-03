# CLAUDE.md

Instructions for AI coding agents working in this repository. Keep it short and current.

## What this is

Parrot: realtime chat you embed in any page as web components, backed by a Cloudflare Worker. A portfolio project; `README.md` is the entry point (embed snippet, contract, versions, security model, deploy).

## Stack

- Node 24 · TypeScript (strict) · npm workspaces
- Web components, Cloudflare Worker, Vitest, Playwright (`e2e/`)
- CI/CD: GitHub Actions

## Commands (they mirror CI)

```bash
npm ci
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm run test:e2e     # Playwright; needs `npx playwright install chromium` once
npm run dev -w @parrot/worker   # wrangler dev --env dev on :8787 (needs apps/worker/.dev.vars)
npm run dev -w @parrot/site     # site dev server
npm run release:widget          # publish the widget into apps/worker/cdn/v<x.y.z> and v<major>
node scripts/contract-docs.mjs --write   # refresh the README contract tables after editing contract.ts
```

## Architecture

- `packages/protocol` (`@parrot/protocol`): message types shared by client and server.
- `packages/elements` (`@parrot/elements`): the embeddable web components.
- `apps/worker` (`@parrot/worker`): the Cloudflare Worker backend.
- `apps/site` (`@parrot/site`): the demo and docs site.
- Where the buzzwords live: the elements are the **web components** (Vue custom elements, shadow DOM); loading them by URL from versioned channels (`/v1/`, `/v1.x.y/`) with a frozen contract is the **microfrontend**; the Worker (the widget's own backend) and `POST /demo/token` (the site's token signer) are the **BFF**. Released bundles live in `apps/worker/cdn/` and are served as Worker static assets (no R2); pinned `v<x.y.z>` folders are immutable.
- `packages/elements/src/contract.ts` is the frozen v1 contract; the README tables between `<!-- contract:start -->` and `<!-- contract:end -->` are generated from it and tested.
- Design: `docs/superpowers/specs/2026-12-02-parrot-microfrontend-design.md`.

## Conventions

- Branch from `main`, open a pull request, merge only with green CI.
- Commit messages and PR titles follow Conventional Commits (`feat:`, `fix:`, `chore:`…).
- New behaviour comes with tests.
- Code, commits and docs in English.
- New environment variables are documented in `.env.example`.

## Don't

- Commit secrets or a real `.env`.
- Push directly to `main`.
- Add a dependency without a clear need.
