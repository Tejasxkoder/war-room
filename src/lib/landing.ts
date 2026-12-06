import { buildSeedData } from "../../prisma/seed-data";
import {
  formatAccuracy,
  formatPoints,
  summarizeBenchmark,
} from "@/lib/benchmarks";
import { formatCost } from "@/lib/room";

const seed = buildSeedData(0);
const benchmark = seed.benchmark;
const benchmarkSummary = summarizeBenchmark(benchmark.scenarios);

function must<T>(value: T | undefined, label: string): T {
  if (value === undefined) {
    throw new Error(`Missing seeded landing data: ${label}`);
  }

  return value;
}

const incident = must(
  seed.incidents.find((item) => item.id === "inc_441"),
  "inc_441",
);
const approval = must(
  seed.approvals.find((item) => item.incidentId === incident.id),
  "approval for inc_441",
);
const run = must(
  seed.agentRuns.find((item) => item.incidentId === incident.id),
  "agent run for inc_441",
);
const alert = must(
  seed.events.find(
    (item) => item.incidentId === incident.id && item.kind === "alert",
  ),
  "alert for inc_441",
);
const note = must(
  seed.events.find(
    (item) => item.incidentId === incident.id && item.kind === "note",
  ),
  "note for inc_441",
);
const hypothesis = must(
  seed.events.find(
    (item) => item.incidentId === incident.id && item.kind === "hypothesis",
  ),
  "hypothesis for inc_441",
);
const deploy = must(
  seed.events.find(
    (item) => item.incidentId === incident.id && item.kind === "deploy",
  ),
  "deploy for inc_441",
);

function displayPoints(points: number): string {
  return formatPoints(points).replace("-", "\u2212");
}

const landingScenarioIds = new Set(["001", "005", "007"]);

export const LANDING_NAV = [
  { label: "The loop", href: "#loop" },
  { label: "Benchmark", href: "#benchmark" },
  { label: "FAQ", href: "#faq" },
] as const;

export const LANDING_SECTION_IDS = ["loop", "benchmark", "faq"] as const;

export const LANDING_HERO = {
  eyebrow: "Incident room",
  headlineLines: [
    "The incident room",
    "where the agent",
    "shows its work.",
  ] as const,
  headline: "The incident room where the agent shows its work.",
  subheadline:
    "War Room keeps the responder, the agent and the evidence on one timeline. Every claim can be checked, and every action waits for a human.",
  primaryCta: "Open the live demo",
  proof: "9 of 12 seeded incidents correct. $0.0556 per incident.",
  note: "Seeded data. No production access. The demo code appears on screen.",
} as const;

export const LANDING_TAGLINE =
  "Every claim carries its source. Every action waits for a human.";

export const LANDING_TAGLINE_NOTE =
  "The agent can move fast and still be checkable.";

export const LANDING_STORY = {
  eyebrow: "Why this exists",
  title: "The answer is not the hard part. The proof is.",
  body: "Most incident tools return a confident paragraph and leave the responder to trust it. War Room puts the work in the room: the alert, the human notes, the agent case and the decision.",
  beforeTitle: "Most incident tools",
  before: [
    "One confident paragraph",
    "No source behind the claim",
    "A summary that dies with the incident",
  ],
  afterTitle: "With War Room",
  after: [
    "One shared timeline",
    "A citation on each claim",
    "A tool trace and a named human decision",
  ],
} as const;

export const LANDING_BENEFITS = [
  {
    number: "01",
    title: "One shared timeline",
    body: "Alerts, human notes, deploys and the agent case land in the same room. The responder does not have to stitch four tools together.",
  },
  {
    number: "02",
    title: "Citations before confidence",
    body: "The agent points at the log line, metric or deploy behind each claim. A guess without a source is visible as a guess.",
  },
  {
    number: "03",
    title: "A human at the action",
    body: "The agent can request a rollback. It cannot run one. The room records who approved or rejected the step.",
  },
  {
    number: "04",
    title: "Runs you can replay",
    body: "Every tool call, latency, token and cost stays on the run. The next responder can read the trace, not a summary.",
  },
] as const;

export const LANDING_STEPS = [
  {
    number: "01",
    title: "Open the room",
    body: "The incident, its services, owner and severity arrive with the alert.",
  },
  {
    number: "02",
    title: "Read the case",
    body: "The agent ranks metrics, reads logs and deploys, then cites every claim in one timeline.",
  },
  {
    number: "03",
    title: "Make the call",
    body: "A named human approves, rejects or asks for more. The room records the decision and updates the run.",
  },
] as const;

export const LANDING_BENCHMARK = {
  eyebrow: "Benchmark",
  title: "A benchmark with the misses left in.",
  body: "The scorecard keeps all 12 seeded incidents, including the partial and wrong answers. The replay restores the same rows and does not call a live model.",
  exactAccuracy: formatAccuracy(benchmarkSummary.accuracy),
  weightedScore: formatAccuracy(benchmarkSummary.weightedScore),
  costPerIncident: formatCost(benchmarkSummary.costPerIncident),
  evidence: `${benchmarkSummary.evidenceCount}/${benchmarkSummary.total}`,
  correct: benchmarkSummary.correct,
  partial: benchmarkSummary.partial,
  wrong: benchmarkSummary.wrong,
  total: benchmarkSummary.total,
  rows: benchmark.scenarios
    .filter((scenario) => landingScenarioIds.has(scenario.id))
    .map((scenario) => ({
      id: scenario.id,
      name: scenario.name,
      verdict: scenario.verdict,
      points: displayPoints(scenario.points),
      cost: formatCost(scenario.cost),
      evidence: scenario.evidence,
    })),
  note: "The full scorecard lives in the app.",
  cta: "Open the full scorecard",
} as const;

export const LANDING_PREVIEW = {
  incidentId: incident.id,
  title: incident.title,
  severity: `P${incident.severity}`,
  services: incident.services.join(", "),
  owner: incident.owner,
  summary: incident.summary,
  alert: alert.text,
  note: note.text,
  deploy: deploy.text,
  hypothesis: hypothesis.text,
  citations: run.citations,
  // The source panel is a sample path, labelled as sample in the hero.
  source: "logs/payments/2026/12/05/pool_exhaustion.log#L8841",
  confidence: `${Math.round(run.confidence * 100)}%`,
  steps: run.steps,
  tokens: `${(run.tokens / 1000).toFixed(1)}k`,
  cost: formatCost(run.costUsd),
  rootCause: run.rootCause,
  approvalAction: approval.action,
  approvalDetail: approval.detail,
  approvalState: "Waiting for a human",
} as const;

export const LANDING_FAQ = [
  {
    question: "What does the agent actually read?",
    answer:
      "Seeded logs, metrics, deploys and past incidents. The preview does not connect to a real production system.",
  },
  {
    question: "When does the agent act?",
    answer:
      "It does not execute remediation. It can request a rollback, and a human approves or rejects it.",
  },
  {
    question: "What happens after approval?",
    answer:
      "The room records the decision and updates the run. The preview does not run the rollback.",
  },
  {
    question: "How is the benchmark scored?",
    answer:
      "Nine of 12 seeded incidents correct. Correct scores 1, partial 0.5, and wrong counts as negative 0.5.",
  },
  {
    question: "Is this connected to a real model?",
    answer:
      "No. The preview uses seeded data and a fixed agent read. The model id is a stored label.",
  },
  {
    question: "Why show the misses?",
    answer:
      "A benchmark that only shows passes is a demo. The scorecard keeps all 12 scenarios, including the wrong answer.",
  },
  {
    question: "What is stored?",
    answer:
      "The incident timeline, events, citations, approvals and runs live in Postgres. The session is a signed cookie.",
  },
  {
    question: "How do I reset the demo?",
    answer:
      "Run `pnpm db:seed` to restore the seeded incident, benchmark and settings.",
  },
] as const;

export const LANDING_FINAL_CTA = {
  eyebrow: "Live demo",
  title: "Open the room. Check the evidence. Make the call.",
  body: "Seeded data, no production access. The demo code appears on the sign in screen.",
  primaryCta: "Open the live demo",
  secondaryCta: "See the benchmark",
} as const;

export const LANDING_FOOTER_NOTE =
  "Preview build. Seeded data, no production access.";

export const LANDING_FOOTER_LINKS = [
  { label: "The loop", href: "#loop" },
  { label: "Benchmark", href: "#benchmark" },
  { label: "FAQ", href: "#faq" },
  { label: "Docs", href: "/docs" },
  { label: "Legal", href: "/legal" },
  { label: "Brand", href: "/logo" },
] as const;
