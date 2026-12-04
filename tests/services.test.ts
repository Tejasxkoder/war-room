import { describe, expect, it } from "vitest";

import {
  formatErrorRate,
  formatLatency,
  formatThroughput,
  serviceStatusMeta,
  sortServicesForDisplay,
  sparklinePoints,
  summarizeServiceHealth,
} from "@/lib/services";

describe("service status", () => {
  it("maps known statuses to readable labels", () => {
    expect(serviceStatusMeta("ok")).toEqual({
      label: "Healthy",
      tone: "ok",
    });
    expect(serviceStatusMeta("degraded")).toEqual({
      label: "Degraded",
      tone: "degraded",
    });
    expect(serviceStatusMeta("down")).toEqual({
      label: "Down",
      tone: "down",
    });
  });

  it("handles an unknown status without losing the raw value", () => {
    expect(serviceStatusMeta("maintenance")).toEqual({
      label: "Maintenance",
      tone: "unknown",
    });
    expect(serviceStatusMeta("")).toEqual({
      label: "Unknown",
      tone: "unknown",
    });
  });
});

describe("service health summary", () => {
  it("counts every status bucket", () => {
    expect(
      summarizeServiceHealth([
        { status: "ok" },
        { status: "ok" },
        { status: "degraded" },
        { status: "down" },
        { status: "maintenance" },
      ]),
    ).toEqual({
      total: 5,
      ok: 2,
      degraded: 1,
      down: 1,
      other: 1,
    });
  });

  it("handles an empty list", () => {
    expect(summarizeServiceHealth([])).toEqual({
      total: 0,
      ok: 0,
      degraded: 0,
      down: 0,
      other: 0,
    });
  });
});

describe("service display order", () => {
  it("puts down services first, then degraded, unknown and healthy", () => {
    const sorted = sortServicesForDisplay([
      { name: "search", status: "ok" },
      { name: "postgres", status: "degraded" },
      { name: "gateway", status: "ok" },
      { name: "payments", status: "down" },
      { name: "queue", status: "maintenance" },
    ]);

    expect(sorted.map((service) => service.name)).toEqual([
      "payments",
      "postgres",
      "queue",
      "gateway",
      "search",
    ]);
  });

  it("sorts services with the same status by name", () => {
    const sorted = sortServicesForDisplay([
      { name: "redis", status: "ok" },
      { name: "checkout", status: "ok" },
    ]);

    expect(sorted.map((service) => service.name)).toEqual([
      "checkout",
      "redis",
    ]);
  });
});

describe("service metric formatting", () => {
  it("formats error rates with useful precision", () => {
    expect(formatErrorRate(0)).toBe("0%");
    expect(formatErrorRate(0.317)).toBe("31.7%");
    expect(formatErrorRate(0.004)).toBe("0.4%");
    expect(formatErrorRate(0.001)).toBe("0.1%");
    expect(formatErrorRate(0.0004)).toBe("0.04%");
  });

  it("formats latency and throughput with grouping", () => {
    expect(formatLatency(2384)).toBe("2,384 ms");
    expect(formatLatency(2)).toBe("2 ms");
    expect(formatThroughput(2400)).toBe("2,400 rps");
    expect(formatLatency(Number.NaN)).toBe("n/a");
  });
});

describe("service sparkline", () => {
  it("returns one point per sample across the full width", () => {
    const points = sparklinePoints([6, 7, 8, 9, 10, 11, 12, 13], 100, 32);
    const pairs = points.split(" ");

    expect(pairs).toHaveLength(8);
    expect(pairs[0].startsWith("0,")).toBe(true);
    expect(pairs[pairs.length - 1].startsWith("100,")).toBe(true);
  });

  it("keeps every point inside the chart height", () => {
    const points = sparklinePoints([1, 100, 1, 100], 100, 32);

    for (const pair of points.split(" ")) {
      const y = Number(pair.split(",")[1]);
      expect(y).toBeGreaterThanOrEqual(2);
      expect(y).toBeLessThanOrEqual(30);
    }
  });

  it("handles empty and single value series", () => {
    expect(sparklinePoints([])).toBe("");
    expect(sparklinePoints([42], 100, 32)).toBe("0,30 100,30");
  });
});
