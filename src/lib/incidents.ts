import type { Prisma } from "@/generated/prisma/client";

export const INCIDENT_STATUSES = ["open", "resolved"] as const;
export const INCIDENT_SEVERITIES = [1, 2, 3, 4] as const;

export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];
export type IncidentStatusFilter = IncidentStatus | "all";
export type IncidentSeverityFilter = number | "all";

export type IncidentFilters = {
  q: string;
  status: IncidentStatusFilter;
  severity: IncidentSeverityFilter;
};

export type IncidentSearchParams = {
  q?: string | string[];
  status?: string | string[];
  severity?: string | string[];
};

export type IncidentView = {
  id: string;
  title: string;
  severity: number;
  status: string;
  startedAt: Date;
  resolvedAt: Date | null;
  owner: string;
  services: string[];
};

export type ActiveIncidentView = IncidentView & {
  impact: string;
  confidence: number | null;
  runStatus: string | null;
  approval: {
    action: string;
    detail: string;
    requestedBy: string;
  } | null;
};

export type RecentEventView = {
  id: string;
  at: Date;
  actorName: string;
  actorType: string;
  kind: string;
  text: string;
  incidentId: string;
  incidentTitle: string;
  severity: number;
};

export function serviceNames(row: {
  services: { service: { name: string } }[];
}): string[] {
  return row.services
    .map((entry) => entry.service.name)
    .sort((left, right) => left.localeCompare(right));
}

export type SeverityTone = "critical" | "high" | "medium" | "low" | "unknown";
export type StatusTone = "open" | "resolved" | "unknown";

const MAX_QUERY_LENGTH = 80;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseIncidentFilters(
  params: IncidentSearchParams = {},
): IncidentFilters {
  const q = firstValue(params.q).trim().slice(0, MAX_QUERY_LENGTH);
  const rawStatus = firstValue(params.status).trim().toLowerCase();
  const status = INCIDENT_STATUSES.includes(rawStatus as IncidentStatus)
    ? (rawStatus as IncidentStatus)
    : "all";
  const rawSeverity = Number(firstValue(params.severity));
  const severity =
    Number.isInteger(rawSeverity) &&
    INCIDENT_SEVERITIES.includes(
      rawSeverity as (typeof INCIDENT_SEVERITIES)[number],
    )
      ? rawSeverity
      : "all";

  return { q, status, severity };
}

export function hasIncidentFilters(filters: IncidentFilters): boolean {
  return (
    Boolean(filters.q) || filters.status !== "all" || filters.severity !== "all"
  );
}

export function buildIncidentWhere(
  filters: IncidentFilters,
): Prisma.IncidentWhereInput {
  const where: Prisma.IncidentWhereInput = {};

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { impact: { contains: filters.q, mode: "insensitive" } },
      {
        services: {
          some: {
            service: {
              name: { contains: filters.q, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  if (filters.status !== "all") {
    where.status = filters.status;
  }

  if (filters.severity !== "all") {
    where.severity = filters.severity;
  }

  return where;
}

const SEVERITY_META: Record<number, { label: string; tone: SeverityTone }> = {
  1: { label: "Critical", tone: "critical" },
  2: { label: "High", tone: "high" },
  3: { label: "Moderate", tone: "medium" },
  4: { label: "Low", tone: "low" },
};

const STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  open: { label: "Open", tone: "open" },
  resolved: { label: "Resolved", tone: "resolved" },
};

export function severityMeta(severity: number): {
  label: string;
  tone: SeverityTone;
} {
  return (
    SEVERITY_META[severity] ?? {
      label: `Severity ${severity}`,
      tone: "unknown",
    }
  );
}

export function statusMeta(status: string): {
  label: string;
  tone: StatusTone;
} {
  return (
    STATUS_META[status] ?? {
      label: status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Unknown",
      tone: "unknown",
    }
  );
}

export function elapsedMs(
  startedAt: Date,
  resolvedAt: Date | null,
  now = Date.now(),
): number {
  const end = resolvedAt ? resolvedAt.getTime() : now;
  return Math.max(0, end - startedAt.getTime());
}

export function formatDuration(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));

  if (minutes < 1) return "<1m";
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;

  if (hours < 24) {
    return restMinutes ? `${hours}h ${restMinutes}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const restHours = hours % 24;

  return restHours ? `${days}d ${restHours}h` : `${days}d`;
}

export function formatRelativeTime(date: Date, now = Date.now()): string {
  const minutes = Math.floor(Math.max(0, now - date.getTime()) / 60_000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function meanResolveMs(
  items: { startedAt: Date; resolvedAt: Date | null }[],
): number | null {
  const durations = items
    .filter(
      (item): item is { startedAt: Date; resolvedAt: Date } =>
        item.resolvedAt !== null,
    )
    .map((item) =>
      Math.max(0, item.resolvedAt.getTime() - item.startedAt.getTime()),
    );

  if (durations.length === 0) return null;

  return Math.round(
    durations.reduce((total, value) => total + value, 0) / durations.length,
  );
}
