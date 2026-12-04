import { formatDuration } from "@/lib/incidents";

export type RunStatusTone =
  | "waiting"
  | "done"
  | "running"
  | "failed"
  | "unknown";

export type VerdictTone =
  | "correct"
  | "partial"
  | "wrong"
  | "probable"
  | "unknown";

export type AgentRunSummary = {
  id: string;
  incidentId: string;
  incidentTitle: string;
  incidentSeverity: number;
  status: string;
  verdict: string;
  startedAt: Date;
  finishedAt: Date | null;
  rootCause: string;
  confidence: number;
  steps: number;
  tokens: number;
  costUsd: number;
  citations: string[];
};

export type AgentStepView = {
  n: number;
  tool: string;
  summary: string;
  ms: number;
};

export type AgentRunDetail = AgentRunSummary & {
  incidentStatus: string;
  trace: AgentStepView[];
};

export type CitationKind = "deploy" | "log" | "metric" | "source";

const RUN_STATUS_META: Record<
  string,
  { label: string; tone: RunStatusTone }
> = {
  waiting_approval: { label: "Waiting approval", tone: "waiting" },
  done: { label: "Done", tone: "done" },
  running: { label: "Running", tone: "running" },
  failed: { label: "Failed", tone: "failed" },
};

const VERDICT_META: Record<string, { label: string; tone: VerdictTone }> = {
  correct: { label: "Correct", tone: "correct" },
  partial: { label: "Partial", tone: "partial" },
  wrong: { label: "Wrong", tone: "wrong" },
  probable: { label: "Probable", tone: "probable" },
};

const CITATION_META: Record<
  CitationKind,
  { label: string; description: string }
> = {
  deploy: {
    label: "Deploy",
    description: "Deploy metadata referenced by the agent run.",
  },
  log: {
    label: "Log",
    description: "Log excerpt referenced by the agent run.",
  },
  metric: {
    label: "Metric",
    description: "Metric series referenced by the agent run.",
  },
  source: {
    label: "Source",
    description: "Source reference captured by the agent run.",
  },
};

export function runStatusMeta(status: string): {
  label: string;
  tone: RunStatusTone;
} {
  return (
    RUN_STATUS_META[status] ?? {
      label: status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Unknown",
      tone: "unknown",
    }
  );
}

export function verdictMeta(verdict: string): {
  label: string;
  tone: VerdictTone;
} {
  return (
    VERDICT_META[verdict] ?? {
      label: verdict
        ? verdict.charAt(0).toUpperCase() + verdict.slice(1)
        : "Unknown",
      tone: "unknown",
    }
  );
}

export function formatRunDuration(
  startedAt: Date,
  finishedAt: Date | null,
  now = Date.now(),
): string {
  const end = finishedAt ? finishedAt.getTime() : now;
  return formatDuration(Math.max(0, end - startedAt.getTime()));
}

export function formatStepLatency(ms: number): string {
  if (!Number.isFinite(ms)) return "n/a";
  return `${Math.round(ms).toLocaleString("en-US")} ms`;
}

export function citationKind(citation: string): CitationKind {
  const value = citation.trim().toLowerCase();

  if (value.startsWith("deploy")) return "deploy";
  if (value.startsWith("log")) return "log";
  if (value.startsWith("metric")) return "metric";
  return "source";
}

export function citationContext(citation: string): {
  kind: CitationKind;
  label: string;
  reference: string;
  description: string;
} {
  const kind = citationKind(citation);
  const meta = CITATION_META[kind];

  return {
    kind,
    label: meta.label,
    reference: citation,
    description: meta.description,
  };
}

export function citationAnchor(citation: string): string {
  const slug = citation
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `source-${slug || "reference"}`;
}

export function uniqueCitations(citations: string[]): string[] {
  return [...new Set(citations.map((citation) => citation.trim()))].filter(
    Boolean,
  );
}
