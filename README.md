# War Room

An incident workspace where humans and an agent share one timeline. The agent reads telemetry, cites what it read, and asks before it acts.

This is the code-only repository. The build log, X posts, deploy notes, and images live in the parent workspace folder.

## Stack

- Next.js 16, App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Node.js 22
- pnpm
- Vitest
- Prettier

## Current build

Build 02, design system and brand.

- `/` renders the build 02 home.
- `/logo` renders the brand page with the mark, lockups, app icon, construction rules and palette.
- Dark is the default theme. The toggle stores the choice in `wr-theme`.
- The Signal W mark, app icon and favicon are in place.
- Vitest covers the health route and the brand geometry.
- No database, auth, or app shell yet.

## Design system

- Manrope for UI text and Geist Mono for code, data and labels.
- Semantic tokens in `src/app/globals.css` cover background, surface, text, border, primary and status colors.
- Dark is the default. Light applies `data-theme="light"` and the `light` class.
- Motion uses `cubic-bezier(0.22, 1, 0.36, 1)` and respects `prefers-reduced-motion`.
- The Signal W keeps the amber node in both themes.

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
  lib/utils.ts
public/
  brand/app-icon.svg
  brand/logo-mark.svg
tests/
  brand.test.tsx
  health.test.ts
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

This is a preview build. Data and sessions will reset until the database and auth pushes land.
