# Contributing

War Room is a seeded portfolio preview. It does not call a live model, connect to real telemetry, or execute remediation. Demo data lives in `prisma/seed-data.ts`.

## Prerequisites

- Node.js 22 (see `.nvmrc`)
- pnpm 11.6.0 (see `packageManager` in `package.json`)
- Docker, for local Postgres and Redis

## Run locally

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

On Windows, use `Copy-Item .env.example .env` for the copy step.

Open <http://127.0.0.1:4174> and sign in with `tejas@northwind.dev`. The password defaults to `demo-room`, and the six digit code is shown on screen in preview builds.

To reset the demo in one step, run `pnpm demo`. It applies migrations, reseeds, and starts the dev server.

## Checks

Run every check before opening a pull request:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
pnpm test:e2e
```

The browser flow reseeds the demo database before it runs. Set `E2E_SKIP_SEED=1` to keep the current data.

## Commits

- One logical change per commit.
- Use conventional prefixes, for example `feat(room): ...`, `fix(auth): ...`, `docs(readme): ...`.
- Keep commits small enough to revert on their own.
- Never commit secrets, `.env` files, or build output.

## Branches

- Active development happens on `dev`. Push to `dev` only.
- `main` is the default branch shown on GitHub. Update it by fast forwarding `dev`, never by squashing, so the commit history stays intact.
