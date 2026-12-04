import { describe, expect, it } from "vitest";

import { buildSeedData } from "../prisma/seed-data";
import {
  formatAccuracy,
  formatPoints,
  summarizeBenchmark,
  type BenchmarkScenarioView,
} from "@/lib/benchmarks";

const data = buildSeedData(new Date("2026-01-01T00:00:00.000Z").getTime());
const scenarios = data.benchmark.scenarios;

describe("benchmark summary", () => {
  it("matches the seeded 12 scenario scorecard", () => {
    const summary = summarizeBenchmark(scenarios);

    expect(summary.total).toBe(12);
    expect(summary.correct).toBe(9);
    expect(summary.partial).toBe(2);
    expect(summary.wrong).toBe(1);
    expect(summary.other).toBe(0);
    expect(summary.accuracy).toBe(0.75);
    expect(summary.weightedScore).toBeCloseTo(9.5 / 12, 8);
    expect(summary.totalPoints).toBe(9.5);
    expect(summary.totalCost).toBeCloseTo(0.6667, 4);
    expect(summary.costPerIncident).toBeCloseTo(0.0555583, 6);
    expect(summary.totalSteps).toBe(64);
    expect(summary.evidenceCount).toBe(10);
    expect(summary.evidenceRate).toBeCloseTo(10 / 12, 8);
  });

  it("handles an empty suite without dividing by zero", () => {
    expect(summarizeBenchmark([])).toEqual({
      total: 0,
      correct: 0,
      partial: 0,
      wrong: 0,
      other: 0,
      accuracy: 0,
      totalPoints: 0,
      weightedScore: 0,
      totalCost: 0,
      costPerIncident: 0,
      totalSteps: 0,
      evidenceCount: 0,
      evidenceRate: 0,
    });
  });

  it("counts unknown verdicts without treating them as correct", () => {
    const summary = summarizeBenchmark([
      {
        id: "001",
        name: "unknown verdict",
        verdict: "maybe",
        points: 0,
        steps: 1,
        cost: 0.01,
        evidence: false,
      } satisfies BenchmarkScenarioView,
    ]);

    expect(summary.correct).toBe(0);
    expect(summary.other).toBe(1);
    expect(summary.accuracy).toBe(0);
  });
});

describe("benchmark formatting", () => {
  it("formats accuracy with one decimal only when needed", () => {
    expect(formatAccuracy(0)).toBe("0%");
    expect(formatAccuracy(0.75)).toBe("75%");
    expect(formatAccuracy(9.5 / 12)).toBe("79.2%");
    expect(formatAccuracy(1)).toBe("100%");
    expect(formatAccuracy(Number.NaN)).toBe("0%");
  });

  it("formats signed scenario points", () => {
    expect(formatPoints(1)).toBe("+1");
    expect(formatPoints(0.5)).toBe("+0.5");
    expect(formatPoints(0)).toBe("0");
    expect(formatPoints(-0.5)).toBe("-0.5");
    expect(formatPoints(Number.NaN)).toBe("0");
  });
});
