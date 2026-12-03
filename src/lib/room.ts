export const ROOM_NOTE_MAX = 600;

export type RoomEventView = {
  id: string;
  at: string;
  actorType: string;
  actorName: string;
  kind: string;
  text: string;
  citations: string[];
};

export type RoomApprovalView = {
  id: string;
  action: string;
  detail: string;
  status: string;
  requestedBy: string;
  requestedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
};

export type RoomIncidentView = {
  id: string;
  title: string;
  severity: number;
  status: string;
  startedAt: string;
  resolvedAt: string | null;
  owner: string;
  impact: string;
  summary: string;
  rootCause: string | null;
  confidence: number;
  services: string[];
};

export type RoomRunView = {
  id: string;
  status: string;
  verdict: string;
  startedAt: string;
  finishedAt: string | null;
  rootCause: string;
  confidence: number;
  steps: number;
  tokens: number;
  costUsd: number;
  citations: string[];
};

export type RoomData = {
  now: number;
  incident: RoomIncidentView;
  events: RoomEventView[];
  approval: RoomApprovalView | null;
  run: RoomRunView | null;
};

export type RoomEventTone =
  "danger" | "accent" | "neutral" | "success" | "muted";
export type RoomApprovalTone = "pending" | "approved" | "rejected";

const EVENT_META: Record<string, { label: string; tone: RoomEventTone }> = {
  alert: { label: "Alert", tone: "danger" },
  note: { label: "Note", tone: "neutral" },
  deploy: { label: "Deploy", tone: "accent" },
  hypothesis: { label: "Hypothesis", tone: "accent" },
  approval: { label: "Approval", tone: "accent" },
  metric: { label: "Metric", tone: "muted" },
  resolution: { label: "Resolution", tone: "success" },
  decision: { label: "Decision", tone: "accent" },
};

const APPROVAL_META: Record<string, { label: string; tone: RoomApprovalTone }> =
  {
    pending: { label: "Pending", tone: "pending" },
    approved: { label: "Approved", tone: "approved" },
    rejected: { label: "Rejected", tone: "rejected" },
  };

const VERDICT_META: Record<string, string> = {
  probable: "Probable",
  correct: "Correct",
  partial: "Partial",
  wrong: "Wrong",
};

export function eventKindMeta(kind: string): {
  label: string;
  tone: RoomEventTone;
} {
  return (
    EVENT_META[kind] ?? {
      label: kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : "Event",
      tone: "neutral",
    }
  );
}

export function approvalStatusMeta(status: string): {
  label: string;
  tone: RoomApprovalTone;
} {
  return (
    APPROVAL_META[status] ?? {
      label: status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Unknown",
      tone: "pending",
    }
  );
}

export function verdictLabel(verdict: string): string {
  return VERDICT_META[verdict] ?? (verdict || "Unknown");
}

export type RoomNoteParse =
  { ok: true; text: string } | { ok: false; error: string };

export function parseRoomNote(input: unknown): RoomNoteParse {
  if (typeof input !== "string") {
    return { ok: false, error: "Write a note before posting." };
  }

  const text = input.trim();

  if (!text) {
    return { ok: false, error: "Write a note before posting." };
  }

  if (text.length > ROOM_NOTE_MAX) {
    return {
      ok: false,
      error: `Keep notes under ${ROOM_NOTE_MAX} characters.`,
    };
  }

  return { ok: true, text };
}

export type RoomDecision = "approved" | "rejected";

export function parseApprovalDecision(input: unknown): RoomDecision | null {
  return input === "approved" || input === "rejected" ? input : null;
}

export function mergeRoomEvent(
  events: RoomEventView[],
  event: RoomEventView,
): RoomEventView[] {
  if (events.some((item) => item.id === event.id)) {
    return events;
  }

  return [...events, event].sort((left, right) => {
    const byTime = left.at.localeCompare(right.at);
    return byTime === 0 ? left.id.localeCompare(right.id) : byTime;
  });
}

export function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(1)}M`;
  }

  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1)}k`;
  }

  return String(tokens);
}

export function formatCost(costUsd: number): string {
  return `$${costUsd.toFixed(4)}`;
}
