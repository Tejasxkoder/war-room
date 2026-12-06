export type DocsMethod = "GET" | "POST";

export type DocsAuth = "Public" | "Session";

export type DocsRoute = {
  method: DocsMethod;
  path: string;
  auth: DocsAuth;
  summary: string;
  returns: string;
};

export type DocsStep = {
  title: string;
  body: string;
  command?: string;
};

export type DocsEnvVar = {
  name: string;
  required: "Required" | "Optional" | "Production" | "With Resend";
  body: string;
};

export type DocsLimitKey =
  "session" | "otp" | "note" | "stream" | "rate" | "process" | "retention";

export type DocsLimit = {
  key: DocsLimitKey;
  title: string;
  body: string;
  tone?: "warning";
};

export type DocsIssue = {
  title: string;
  body: string;
};

export const DOCS_META = {
  eyebrow: "Documentation",
  title: "Run the preview without guessing.",
  description:
    "The routes, limits and failure modes behind the room. Every value here comes from the current preview.",
  badges: ["Preview build", "Seeded data", "No model calls"],
  notice:
    "No request rate limit is implemented. Put the app behind a rate limiter before you expose it.",
} as const;

export const DOCS_SECTIONS = [
  { id: "quick-start", label: "Quick start" },
  { id: "configuration", label: "Configuration" },
  { id: "routes", label: "API routes" },
  { id: "limits", label: "Limits" },
  { id: "troubleshooting", label: "Troubleshooting" },
  { id: "postman", label: "Postman" },
  { id: "not-in-preview", label: "Not in this preview" },
] as const;

export const DOCS_STEPS: readonly DocsStep[] = [
  {
    title: "Start the data services",
    body: "The preview expects Postgres on port 5432. Redis on port 6379 is optional for one process, but the OTP store falls back to memory without it.",
    command: "docker compose up -d",
  },
  {
    title: "Create the environment file",
    body: "Copy the example file and set `AUTH_SECRET`. The seeded account uses `DEMO_PASSWORD`, which defaults to `demo-room`.",
  },
  {
    title: "Install and seed",
    body: "Install dependencies, apply the schema and load the demo workspace.",
    command: "pnpm install\npnpm db:migrate\npnpm db:seed",
  },
  {
    title: "Start the app",
    body: "The dev server listens on port 4174. The health route should return `200` with the database up.",
    command: "pnpm dev",
  },
  {
    title: "Sign in",
    body: "Use the seeded account on the sign in screen. In preview delivery the 6 digit code appears on screen. Do not use a real password.",
  },
];

export const DOCS_ENV: readonly DocsEnvVar[] = [
  {
    name: "DATABASE_URL",
    required: "Required",
    body: "Postgres connection string.",
  },
  {
    name: "REDIS_URL",
    required: "Optional",
    body: "OTP store. Without it the app uses process memory.",
  },
  {
    name: "AUTH_SECRET",
    required: "Production",
    body: "Signs the session cookie. The development fallback is not for production.",
  },
  {
    name: "DEMO_PASSWORD",
    required: "Optional",
    body: "Password for the seeded account. The default is `demo-room`.",
  },
  {
    name: "OTP_TTL_SECONDS",
    required: "Optional",
    body: "Ticket lifetime in seconds. The default is `300`.",
  },
  {
    name: "DEMO_OTP",
    required: "Optional",
    body: "Set to `false` to hide the code and require email delivery.",
  },
  {
    name: "RESEND_API_KEY",
    required: "Optional",
    body: "Enables email delivery of the code.",
  },
  {
    name: "EMAIL_FROM",
    required: "With Resend",
    body: "Sender address for the code email.",
  },
];

export const DOCS_ROUTES: readonly DocsRoute[] = [
  {
    method: "GET",
    path: "/api/health",
    auth: "Public",
    summary: "Checks the database with a simple query.",
    returns: '`200` with `database: "up"`, or `503` with `database: "down"`.',
  },
  {
    method: "POST",
    path: "/api/auth/otp/request",
    auth: "Public",
    summary:
      "Checks the seeded email and password, then creates a 6 digit ticket.",
    returns:
      "`ticketId`, `delivery`, `expiresAt`, `ttlSeconds` and `demoCode` in preview.",
  },
  {
    method: "POST",
    path: "/api/auth/otp/verify",
    auth: "Public",
    summary: "Checks the 6 digit code and starts a session.",
    returns: "The user profile and an HttpOnly `wr_session` cookie.",
  },
  {
    method: "GET",
    path: "/api/session",
    auth: "Public",
    summary: "Reads the current session cookie.",
    returns: "`authenticated: true` with the user, or `authenticated: false`.",
  },
  {
    method: "POST",
    path: "/api/auth/logout",
    auth: "Public",
    summary: "Clears the session cookie.",
    returns: "`ok: true` and an expired cookie.",
  },
  {
    method: "GET",
    path: "/api/incidents/:id/approval",
    auth: "Session",
    summary: "Returns the latest approval for an incident.",
    returns: "The approval status, action, detail and decision fields.",
  },
  {
    method: "POST",
    path: "/api/incidents/:id/approval",
    auth: "Session",
    summary: "Records an `approved` or `rejected` decision.",
    returns: "The updated approval and a new room event.",
  },
  {
    method: "POST",
    path: "/api/incidents/:id/events",
    auth: "Session",
    summary: "Adds a note to the room timeline.",
    returns: "`201` with the new event, or a validation error.",
  },
  {
    method: "GET",
    path: "/api/incidents/:id/events/stream",
    auth: "Session",
    summary: "Streams room events with `text/event-stream`.",
    returns:
      "A backlog, live events, a 15 second heartbeat and a 3 second retry hint.",
  },
];

export const DOCS_LIMITS: readonly DocsLimit[] = [
  {
    key: "session",
    title: "Session",
    body: "12 hours. The cookie is HttpOnly and SameSite Lax, and it is secure in production.",
  },
  {
    key: "otp",
    title: "One time code",
    body: "6 digits, 5 minute expiry, single use and 5 attempts. A wrong code returns the remaining tries.",
  },
  {
    key: "note",
    title: "Room note",
    body: "600 characters after trimming. Empty notes are rejected.",
  },
  {
    key: "stream",
    title: "Event stream",
    body: "15 second heartbeat and a 3 second retry hint. The stream resumes from `Last-Event-ID` or the `since` query.",
  },
  {
    key: "rate",
    title: "Request rate limit",
    body: "Not implemented in this preview. Put the app behind a rate limiter before you expose it.",
    tone: "warning",
  },
  {
    key: "process",
    title: "Process scope",
    body: "The fallback OTP store and the room event bus are process local. A multi instance deploy needs shared Redis and a shared event bus.",
    tone: "warning",
  },
  {
    key: "retention",
    title: "Retention",
    body: "No retention job runs. Seeded rows stay until you reseed or drop the database.",
  },
];

export const DOCS_ISSUES: readonly DocsIssue[] = [
  {
    title: "Health returns 503",
    body: "Postgres is not reachable. Start the database, check `DATABASE_URL` and run `pnpm db:migrate`.",
  },
  {
    title: "The code expired",
    body: "Request a new code. A ticket lasts 5 minutes and is removed after one verify attempt.",
  },
  {
    title: "Too many attempts",
    body: "A ticket locks after 5 wrong codes. Request a new code and use the latest one.",
  },
  {
    title: "Redis is not running",
    body: "The app warns and falls back to process memory. Sign in still works in one process, but a restart clears tickets.",
  },
  {
    title: "The session disappears",
    body: "The cookie expired or `AUTH_SECRET` changed. Sign in again. Rotating the secret invalidates every session.",
  },
  {
    title: "Live updates stop",
    body: "The stream uses a process local bus. A multi instance deploy needs a shared event bus.",
  },
  {
    title: "The demo data is stale",
    body: "Run `pnpm db:seed` to restore the incidents, runs, approvals, settings and benchmark.",
  },
];

export const DOCS_POSTMAN = {
  title: "Try the API with Postman",
  body: "Import `postman/WarRoom.postman_collection.json` and set `baseUrl` to the running app. The collection includes a request OTP step, a verify OTP step, the room routes, a signed out session check and an unknown route check.",
  steps: [
    "Import the collection from the repo.",
    "Set `baseUrl` to `http://127.0.0.1:4174`.",
    "Run Request OTP, then Verify OTP. Save the `ticketId` and code.",
    "Run the room requests with the session cookie.",
  ],
} as const;

export const DOCS_LIMITATIONS = [
  "No live model provider, no model call and no generated answer at runtime.",
  "No real telemetry, log or deploy connection. The evidence is seeded.",
  "No remediation execution. An approval only records the decision.",
  "No email delivery unless `RESEND_API_KEY` and `EMAIL_FROM` are set.",
  "No request rate limit and no production abuse controls.",
  "No shared event bus or shared OTP store for a multi instance deploy.",
  "No retention job, export or delete flow for a production data set.",
] as const;
