# War Room

An incident workspace where humans and an agent share one timeline. The agent reads telemetry, cites what it read, and asks before it acts.

This is the code-only repository. The build log, X posts, deploy notes, and images live in the parent workspace folder.

## Stack

- Next.js 16, App Router
- React 19
- TypeScript
- Tailwind CSS 4
- PostgreSQL 18
- Prisma 7
- Redis 8
- Node.js 22
- pnpm
- Vitest
- Prettier

## Current build

Build 03, Prisma and Postgres.

- `/` renders the build 02 home.
- `/logo` renders the brand page with the mark, lockups, app icon, construction rules and palette.
- Dark is the default theme. The toggle stores the choice in `wr-theme`.
- The Signal W mark, app icon and favicon are in place.
- Prisma schema, migration, and seed data are in `prisma/`.
- `/api/health` checks the database and returns `database: "up"`, or `503` with `database: "down"`.
- `docker-compose.yml` starts Postgres and Redis.
- Vitest covers the health route and the seed data shape.
- No auth, app shell, or API routes for incidents yet.

## Design system

- Manrope for UI text and Geist Mono for code, data and labels.
- Semantic tokens in `src/app/globals.css` cover background, surface, text, border, primary and status colors.
- Dark is the default. Light applies `data-theme="light"` and the `light` class.
- Motion uses `cubic-bezier(0.22, 1, 0.36, 1)` and respects `prefers-reduced-motion`.
- The Signal W keeps the amber node in both themes.

## Database

Copy the example environment file, start Postgres and Redis, then migrate and seed:

```bash
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm db:seed
```

The seed inserts 4 incidents, 7 services, 16 events, 3 agent runs, and 12 benchmark scenarios. The data is demo data for the preview build.

Prisma Studio:

```bash
pnpm db:studio
```

## Run

```bash
pnpm install
pnpm dev
```

Open <http://127.0.0.1:4174>.

## Test

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Postman

Import `postman/WarRoom.postman_collection.json` into Postman. The collection uses a `baseUrl` variable set to `http://127.0.0.1:4174`.

## Structure

```text
prisma/
  migrations/
  schema.prisma
  seed-data.ts
  seed.ts
src/
  app/
    api/health/route.ts
    logo/page.tsx
    globals.css
    icon.svg
    layout.tsx
    page.tsx
  components/
    brand/logo.tsx
    theme-provider.tsx
    theme-toggle.tsx
    ui/button.tsx
  lib/
    db.ts
    utils.ts
public/
  brand/app-icon.svg
  brand/logo-mark.svg
tests/
  brand.test.tsx
  health.test.ts
  seed.test.ts
docker-compose.yml
prisma7.config.ts
```

## Build order

1. Next.js foundation
2. Design system and brand
3. Prisma and Postgres
4. Auth and OTP
5. App shell
6. Overview and incidents
7. Live room and SSE
8. Services and agent runs
9. Benchmarks and settings
10. Landing page
11. Docs, legal, and 404
12. Tests, CI, and deploy

## Deploy

Vercel is the default target. Deploy notes live in the workspace root as `GITHUB_DEPLOY.md`.

This is a preview build. Data and sessions will reset until the auth push lands.
