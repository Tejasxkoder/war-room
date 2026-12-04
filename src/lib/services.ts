export type ServiceStatusTone = "ok" | "degraded" | "down" | "unknown";

export type ServiceView = {
  id: string;
  name: string;
  status: string;
  errorRate: number;
  p99: number;
  rps: number;
  connections: string;
  owner: string;
  deps: string[];
  series: number[];
};

export type ServiceHealthSummary = {
  total: number;
  ok: number;
  degraded: number;
  down: number;
  other: number;
};

const STATUS_META: Record<
  string,
  { label: string; tone: ServiceStatusTone }
> = {
  ok: { label: "Healthy", tone: "ok" },
  degraded: { label: "Degraded", tone: "degraded" },
  down: { label: "Down", tone: "down" },
};

const STATUS_RANK: Record<ServiceStatusTone, number> = {
  down: 0,
  degraded: 1,
  unknown: 2,
  ok: 3,
};

export function serviceStatusMeta(status: string): {
  label: string;
  tone: ServiceStatusTone;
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

export function summarizeServiceHealth(
  services: Pick<ServiceView, "status">[],
): ServiceHealthSummary {
  const summary: ServiceHealthSummary = {
    total: services.length,
    ok: 0,
    degraded: 0,
    down: 0,
    other: 0,
  };

  for (const service of services) {
    if (service.status === "ok") summary.ok += 1;
    else if (service.status === "degraded") summary.degraded += 1;
    else if (service.status === "down") summary.down += 1;
    else summary.other += 1;
  }

  return summary;
}

export function sortServicesForDisplay<
  T extends { name: string; status: string },
>(services: T[]): T[] {
  return [...services].sort((left, right) => {
    const byStatus =
      STATUS_RANK[serviceStatusMeta(left.status).tone] -
      STATUS_RANK[serviceStatusMeta(right.status).tone];

    return byStatus === 0 ? left.name.localeCompare(right.name) : byStatus;
  });
}

export function formatErrorRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "0%";

  const percent = rate * 100;
  const digits = percent >= 10 ? 1 : percent >= 0.1 ? 2 : 3;
  const value = percent
    .toFixed(digits)
    .replace(/0+$/, "")
    .replace(/\.$/, "");

  return `${value}%`;
}

export function formatLatency(ms: number): string {
  if (!Number.isFinite(ms)) return "n/a";
  return `${Math.round(ms).toLocaleString("en-US")} ms`;
}

export function formatThroughput(rps: number): string {
  if (!Number.isFinite(rps)) return "n/a";
  return `${Math.round(rps).toLocaleString("en-US")} rps`;
}

export function sparklinePoints(
  series: number[],
  width = 100,
  height = 32,
): string {
  const values = series.filter((value) => Number.isFinite(value));
  if (values.length === 0) return "";

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const yFor = (value: number) =>
    Math.round((2 + (1 - (value - min) / span) * (height - 4)) * 100) / 100;

  if (values.length === 1) {
    const y = yFor(values[0]);
    return `0,${y} ${width},${y}`;
  }

  return values
    .map((value, index) => {
      const x = Math.round(((index / (values.length - 1)) * width) * 100) / 100;
      return `${x},${yFor(value)}`;
    })
    .join(" ");
}
