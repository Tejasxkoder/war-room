import { describe, expect, it } from "vitest";

import {
  buildIncidentWhere,
  elapsedMs,
  formatDuration,
  formatRelativeTime,
  hasIncidentFilters,
  meanResolveMs,
  parseIncidentFilters,
  severityMeta,
  statusMeta,
} from "@/lib/incidents";

const minute = 60_000;
const hour = 60 * minute;

describe("incident filters", () => {
  it("defaults to no filters", () => {
    expect(parseIncidentFilters()).toEqual({
      q: "",
      status: "all",
      severity: "all",
    });
  });

  it("trims the query and caps it at 80 characters", () => {
    const long = "x".repeat(140);

    expect(parseIncidentFilters({ q: `  ${long}  ` }).q).toHaveLength(80);
    expect(parseIncidentFilters({ q: "  payments  " }).q).toBe("payments");
  });

  it("takes the first value when a parameter repeats", () => {
    expect(
      parseIncidentFilters({
        q: ["payments", "search"],
        status: ["open", "resolved"],
        severity: ["2", "3"],
      }),
    ).toEqual({ q: "payments", status: "open", severity: 2 });
  });

  it("ignores unknown status and severity values", () => {
    expect(
      parseIncidentFilters({ status: "investigating", severity: "9" }),
    ).toEqual({ q: "", status: "all", severity: "all" });

    expect(parseIncidentFilters({ severity: "2.5" }).severity).toBe("all");
  });

  it("detects whether any filter is active", () => {
    expect(hasIncidentFilters(parseIncidentFilters())).toBe(false);
    expect(hasIncidentFilters({ q: "", status: "open", severity: "all" })).toBe(
      true,
    );
    expect(
      hasIncidentFilters({ q: "db", status: "all", severity: "all" }),
    ).toBe(true);
    expect(hasIncidentFilters({ q: "", status: "all", severity: 2 })).toBe(
      true,
    );
  });
});

describe("incident where clause", () => {
  it("returns an empty filter when nothing is set", () => {
    expect(buildIncidentWhere(parseIncidentFilters())).toEqual({});
  });

  it("searches titles, impact and service names", () => {
    const where = buildIncidentWhere({
      q: "payments",
      status: "all",
      severity: "all",
    });

    expect(where.OR).toHaveLength(3);
    expect(where.status).toBeUndefined();
    expect(where.severity).toBeUndefined();
  });

  it("adds status and severity to the filter", () => {
    const where = buildIncidentWhere({
      q: "",
      status: "resolved",
      severity: 3,
    });

    expect(where).toEqual({ status: "resolved", severity: 3 });
  });
});

describe("duration and time formatting", () => {
  it("formats durations from minutes to days", () => {
    expect(formatDuration(0)).toBe("<1m");
    expect(formatDuration(minute - 1)).toBe("<1m");
    expect(formatDuration(18 * minute)).toBe("18m");
    expect(formatDuration(2 * hour + 26 * minute)).toBe("2h 26m");
    expect(formatDuration(2 * hour)).toBe("2h");
    expect(formatDuration(26 * hour)).toBe("1d 2h");
    expect(formatDuration(2 * 24 * hour)).toBe("2d");
    expect(formatDuration(-minute)).toBe("<1m");
  });

  it("formats relative times", () => {
    const now = new Date("2026-12-03T12:00:00Z").getTime();

    expect(formatRelativeTime(new Date(now - 30_000), now)).toBe("just now");
    expect(formatRelativeTime(new Date(now - 18 * minute), now)).toBe(
      "18m ago",
    );
    expect(formatRelativeTime(new Date(now - 2 * hour), now)).toBe("2h ago");
    expect(formatRelativeTime(new Date(now - 2 * 24 * hour), now)).toBe(
      "2d ago",
    );
    expect(formatRelativeTime(new Date(now + hour), now)).toBe("just now");
  });

  it("measures elapsed time and clamps negatives", () => {
    const startedAt = new Date("2026-12-03T11:00:00Z");
    const resolvedAt = new Date("2026-12-03T11:28:00Z");
    const now = new Date("2026-12-03T12:00:00Z").getTime();

    expect(elapsedMs(startedAt, resolvedAt, now)).toBe(28 * minute);
    expect(elapsedMs(startedAt, null, now)).toBe(hour);
    expect(elapsedMs(new Date(now + hour), null, now)).toBe(0);
  });
});

describe("mean resolve time", () => {
  it("returns null without resolved incidents", () => {
    expect(meanResolveMs([])).toBeNull();
    expect(
      meanResolveMs([
        {
          startedAt: new Date("2026-12-03T11:00:00Z"),
          resolvedAt: null,
        },
      ]),
    ).toBeNull();
  });

  it("averages resolved incidents", () => {
    expect(
      meanResolveMs([
        {
          startedAt: new Date("2026-12-03T11:00:00Z"),
          resolvedAt: new Date("2026-12-03T11:28:00Z"),
        },
        {
          startedAt: new Date("2026-12-03T10:00:00Z"),
          resolvedAt: new Date("2026-12-03T10:34:00Z"),
        },
      ]),
    ).toBe(31 * minute);
  });
});

describe("severity and status labels", () => {
  it("labels each severity", () => {
    expect(severityMeta(1)).toEqual({ label: "Critical", tone: "critical" });
    expect(severityMeta(2)).toEqual({ label: "High", tone: "high" });
    expect(severityMeta(3)).toEqual({ label: "Moderate", tone: "medium" });
    expect(severityMeta(4)).toEqual({ label: "Low", tone: "low" });
    expect(severityMeta(9)).toEqual({
      label: "Severity 9",
      tone: "unknown",
    });
  });

  it("labels known and unknown statuses", () => {
    expect(statusMeta("open")).toEqual({ label: "Open", tone: "open" });
    expect(statusMeta("resolved")).toEqual({
      label: "Resolved",
      tone: "resolved",
    });
    expect(statusMeta("investigating")).toEqual({
      label: "Investigating",
      tone: "unknown",
    });
  });
});
