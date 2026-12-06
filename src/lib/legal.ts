export type LegalSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export const LEGAL_META = {
  eyebrow: "Legal and data",
  title: "What this preview stores, and what it does not.",
  description:
    "A plain language note for the portfolio preview. It is not a production service and it does not take real customer data.",
  updated: "Preview build, December 2026.",
} as const;

export const LEGAL_SUMMARY = [
  "The incidents, services, agent runs, scores and approvals are seeded demo data.",
  "The app does not call a live model and does not execute remediation.",
  "One session cookie and one local theme setting are used.",
  "No analytics, advertising or error tracking SDKs are included.",
] as const;

export const LEGAL_SECTIONS: readonly LegalSection[] = [
  {
    id: "scope",
    title: "Preview scope",
    paragraphs: [
      "This site is a portfolio preview. The incidents, services, agent runs, benchmark scores and approvals are seeded demo data. They do not describe a real company, customer or production incident.",
      "Do not enter real credentials, customer data or confidential information. The sign in form prefills a demo account. Use the demo password and do not reuse a real password.",
    ],
  },
  {
    id: "stored",
    title: "What the app stores",
    paragraphs: [
      "The preview keeps its data in Postgres and, when configured, Redis.",
    ],
    bullets: [
      "Postgres stores the seeded workspace: incidents, room events, citations, agent runs, approvals, settings and the demo user.",
      "Added room notes are stored in Postgres and appear in the demo timeline.",
      "OTP tickets are stored in Redis when `REDIS_URL` is set. Without Redis they stay in process memory. The ticket stores a hash of the code, not the code itself.",
      "The app does not store a model provider key and does not call a live model.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    paragraphs: [
      "After a successful code check the app sets one cookie, `wr_session`. It is HttpOnly, SameSite Lax and secure in production. It expires after 12 hours and signing out clears it.",
      "The theme toggle stores your choice in localStorage under `wr-theme`. It is not a cookie. The app does not set analytics or advertising cookies.",
    ],
  },
  {
    id: "retention",
    title: "Retention and removal",
    paragraphs: [
      "No retention job runs in this preview. Seeded rows stay until you reseed or drop the database.",
      "Run `pnpm db:seed` to restore the demo workspace. Rotating `AUTH_SECRET` invalidates every session. To remove notes you added, reseed the database.",
    ],
  },
  {
    id: "third-parties",
    title: "Third parties",
    paragraphs: [
      "The preview can send a sign in code through Resend only when `RESEND_API_KEY` and `EMAIL_FROM` are set. Otherwise the code appears on screen in preview delivery.",
      "The app does not include analytics, advertising or error tracking SDKs. A hosting or database provider may keep its own operational logs outside this app.",
    ],
  },
  {
    id: "production",
    title: "No production promise",
    paragraphs: [
      "This preview is provided as is, without a service level agreement, data processing agreement or production support. It is not a production incident response tool.",
      "Do not rely on it for real incidents, customer data or regulated workloads.",
    ],
  },
  {
    id: "questions",
    title: "Questions",
    paragraphs: [
      "For questions about the preview, open an issue in the public repository. The source is the best record of what the app does.",
    ],
  },
];

export const LEGAL_REPO_URL = "https://github.com/Tejasxkoder/war-room";

export const LEGAL_REPO_LABEL = "Open the repository";
