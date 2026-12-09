# War Room

[![CI](https://github.com/Tejasxkoder/war-room/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Tejasxkoder/war-room/actions/workflows/ci.yml)

An incident workspace where humans and an agent share one timeline. In this preview the agent trace is seeded demo data, and every proposed action waits for human approval.

Build notes, X posts, and images live in the parent workspace folder. This repository contains the app, tests, CI, and deploy config.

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
- Playwright
- Prettier

## Preview

This is a seeded portfolio preview. The app does not call a live model, connect to real telemetry or execute remediation.

- `/` renders the marketing landing page.
- `/docs` covers run steps, API routes, limits and troubleshooting.
- `/legal` covers preview data, cookies and retention.
- `/sign-in` signs the seeded account in with email, password and a six digit code.
- `/overview`, `/incidents`, `/services`, `/agent-runs`, `/benchmarks` and `/settings` are the protected app screens.
- `/app` redirects to `/overview`.
- `/logo` renders the brand page with the mark, lockups, app icon, construction rules and palette.
- `/api/health` checks the database and returns `database: "up"`, or 503 with `database: "down"`.
- Dark is the default theme. The toggle stores the choice in `wr-theme`.
- Prisma schema, migrations, and seed data are in `prisma/`.
- `docker-compose.yml` starts Postgres and Redis.
- The seed inserts 4 incidents, 7 services, 16 events, 3 agent runs, and 12 benchmark scenarios. The data is demo data for the preview build.

## Prisma Studio

```bash
pnpm db:studio
```

## Database

Copy the example environment file, start Postgres and Redis, then migrate and seed:

```bash
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm db:seed
```

On Windows, use `Copy-Item .env.example .env` for the copy step.

The seed inserts 4 incidents, 7 services, 16 events, 3 agent runs, and 12 benchmark scenarios. The data is demo data for the preview build.

## Auth

The seeded account is `tejas@northwind.dev` with the password from `DEMO_PASSWORD`, which defaults to `demo-room`. The same password is pre filled on the sign in page.

Email and password are checked against the seeded user with scrypt.

A six digit ticket is created and stored with a five minute TTL.

The code works once. A wrong code costs one of five attempts.

A correct code sets a signed `wr_session` cookie that lasts twelve hours.

`proxy.ts` redirects signed out visitors from the app routes to `/sign-in` and returns `401` for protected API routes.

`DEMO_OTP` defaults to `true`, so preview builds show the code on screen instead of sending email. Add `RESEND_API_KEY` and `EMAIL_FROM` to send real email. OTP tickets use Redis when `REDIS_URL` is reachable and fall back to a process local store with a warning when it is not.

Set `AUTH_SECRET` in every deployed environment. The development fallback is not used when `NODE_ENV=production`.

## Run

```bash
pnpm install
pnpm dev
```

Open <http://127.0.0.1:4174>.

After the database is migrated and seeded, `pnpm demo` applies migrations, reseeds, and starts the dev server in one command. See `CONTRIBUTING.md` for the full local setup.

## Test

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
```

The browser flow uses Playwright and Chromium:

```bash
pnpm build
pnpm test:e2e
```

The Playwright setup reseeds the demo database before the run. Set `E2E_SKIP_SEED=1` to keep the current data. The flow covers sign in, the incident room, a note, approval, the theme toggle, and the mobile menu. Set `PLAYWRIGHT_BASE_URL` to point at another server. The web server starts with `pnpm start` when one is not already running.

## CI

GitHub Actions runs on every push to `dev` and `main` and on pull requests. The quality job runs format, lint, typecheck, unit tests, and build. The browser job starts Postgres 18 and Redis 8, applies migrations, seeds demo data, builds the app, and runs the Chromium flow. Reports are kept for seven days.

## Postman

Import `postman/WarRoom.postman_collection.json` into Postman. The collection uses a `baseUrl` variable set to `http://127.0.0.1:4174`. It covers health, the OTP request and verify flow, the room approval, note and stream routes, an unknown route check, and sign out.

## Structure

```text
CONTRIBUTING.md
LICENSE
.github/
  workflows/ci.yml
e2e/
  app.spec.ts
  global-setup.ts
prisma/
  migrations/
  schema.prisma
  seed-data.ts
  seed.ts
src/
  app/
    (app)/
    (auth)/sign-in/page.tsx
    (marketing)/
    api/
    docs/page.tsx
    legal/page.tsx
    not-found.tsx
    globals.css
    layout.tsx
  components/
    agent/
    auth/
    benchmarks/
    brand/
    docs/
    landing/
    layout/
    overview/
    public/
    settings/
    ui/
  lib/
    auth/
    benchmarks-data.ts
    benchmarks.ts
    docs.ts
    landing.ts
    legal.ts
    room-data.ts
    room.ts
    settings-data.ts
    utils.ts
  proxy.ts
public/
  brand/app-icon.svg
  brand/logo-mark.svg
tests/
  auth-otp.test.ts
  auth-password.test.ts
  auth-proxy.test.ts
  auth-routes.test.ts
  auth-session.test.ts
  brand.test.tsx
  docs.test.tsx
  health.test.ts
  landing.test.ts
  legal.test.tsx
  seed.test.ts
docker-compose.yml
playwright.config.ts
prisma7.config.ts
vercel.json
```

## Deploy

Vercel is the target. `vercel.json` pins the Next.js framework and the pnpm commands.

1. Create a Vercel project from this repository. Use `dev` for preview deployments.
2. Add a managed Postgres database and a managed Redis database.
3. Set these variables for Production and Preview:
   - `DATABASE_URL`: the pooled Postgres connection string.
   - `REDIS_URL`: the Redis connection string. Required on Vercel because the in-memory OTP store is per instance.
   - `AUTH_SECRET`: a random 32+ character secret.
   - `DEMO_PASSWORD`: the seeded account password.
   - `DEMO_OTP=true` to show the code on screen, or `false` with `RESEND_API_KEY` and `EMAIL_FROM`.
   - `OTP_TTL_SECONDS=300`.
4. Apply migrations and seed once against the deployment database:

```bash
DATABASE_URL="<deployment-url>" pnpm db:deploy
DATABASE_URL="<deployment-url>" pnpm db:seed
```

5. Deploy. Confirm `/`, `/sign-in`, and `/overview` after signing in.

This is a preview build. It does not call a live model, read real telemetry, or run remediation. Sessions reset when `AUTH_SECRET` rotates, and demo rows reset when the seed runs again.
