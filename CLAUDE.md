# CLAUDE.md

Instructions for AI coding agents working in this repository. Keep it short and current.

## What this is

Parrot: realtime chat you embed in any page as web components, backed by a Cloudflare Worker.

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
```

## Architecture

- `packages/protocol` (`@parrot/protocol`): message types shared by client and server.
- `packages/elements` (`@parrot/elements`): the embeddable web components.
- `apps/worker` (`@parrot/worker`): the Cloudflare Worker backend.
- `apps/site` (`@parrot/site`): the demo and docs site.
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
