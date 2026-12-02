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

Build 04, Auth and OTP.

- `/` renders the build 02 home.
- `/logo` renders the brand page with the mark, lockups, app icon, construction rules and palette.
- `/sign-in` signs the seeded account in with email, password and a six digit code.
- `/app` is the protected placeholder for the app shell that lands in build 05.
- Dark is the default theme. The toggle stores the choice in `wr-theme`.
- The Signal W mark, app icon and favicon are in place.
- Prisma schema, migrations, and seed data are in `prisma/`.
- `/api/health` checks the database and returns `database: "up"`, or `503` with `database: "down"`.
- `docker-compose.yml` starts Postgres and Redis.
- Vitest covers the health route, the seed data shape, password hashing, session tokens, OTP tickets, the auth routes and the proxy.
- Incident, service and benchmark routes land in later pushes.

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

## Auth

The seeded account is `tejas@northwind.dev` with the password from `DEMO_PASSWORD`, which defaults to `demo-room`. The same password is pre filled on the sign in page.

1. Email and password are checked against the seeded user with scrypt.
2. A six digit ticket is created and stored with a five minute TTL.
3. The code works once. A wrong code costs one of five attempts.
4. A correct code sets a signed `wr_session` cookie that lasts twelve hours.
5. `proxy.ts` redirects signed out visitors from `/app` to `/sign-in` and returns `401` for protected API routes.

`DEMO_OTP` defaults to `true`, so preview builds show the code on screen instead of sending email. Add `RESEND_API_KEY` and `EMAIL_FROM` to send real email. OTP tickets use Redis when `REDIS_URL` is reachable and fall back to a process local store with a warning when it is not.

Set `AUTH_SECRET` in every deployed environment. The development fallback is not used when `NODE_ENV=production`.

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

Import `postman/WarRoom.postman_collection.json` into Postman. The collection uses a `baseUrl` variable set to `http://127.0.0.1:4174`. It runs health, requests an OTP, verifies it, checks the session, then signs out. The request and verify steps pass the ticket and code through collection variables.

## Structure

```text
prisma/
  migrations/
  schema.prisma
  seed-data.ts
  seed.ts
src/
  app/
    (auth)/sign-in/page.tsx
    api/auth/logout/route.ts
    api/auth/otp/request/route.ts
    api/auth/otp/verify/route.ts
    api/health/route.ts
    api/session/route.ts
    app/page.tsx
    logo/page.tsx
    globals.css
    icon.svg
    layout.tsx
    page.tsx
  components/
    auth/sign-in-form.tsx
    auth/sign-out-button.tsx
    brand/logo.tsx
    theme-provider.tsx
    theme-toggle.tsx
    ui/button.tsx
  lib/
    auth/deliver.ts
    auth/otp-store.ts
    auth/otp.ts
    auth/password.ts
    auth/server.ts
    auth/session.ts
    db.ts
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

This is a preview build. Seeded data and sessions reset when the database is reseeded or the session secret rotates.
