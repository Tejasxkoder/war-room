import { describe, expect, it } from "vitest";

import {
  citationAnchor,
  citationContext,
  citationKind,
  formatRunDuration,
  formatStepLatency,
  runStatusMeta,
  uniqueCitations,
  verdictMeta,
} from "@/lib/agent-runs";

const minute = 60_000;

describe("agent run status and verdict labels", () => {
  it("maps known run statuses", () => {
    expect(runStatusMeta("waiting_approval")).toEqual({
      label: "Waiting approval",
      tone: "waiting",
    });
    expect(runStatusMeta("done")).toEqual({
      label: "Done",
      tone: "done",
    });
  });

  it("maps known verdicts", () => {
    expect(verdictMeta("correct")).toEqual({
      label: "Correct",
      tone: "correct",
    });
    expect(verdictMeta("probable")).toEqual({
      label: "Probable",
      tone: "probable",
    });
  });

  it("falls back without losing the raw value", () => {
    expect(runStatusMeta("paused")).toEqual({
      label: "Paused",
      tone: "unknown",
    });
    expect(verdictMeta("maybe")).toEqual({
      label: "Maybe",
      tone: "unknown",
    });
  });
});

describe("agent run formatting", () => {
  const now = new Date("2026-12-04T12:00:00.000Z").getTime();

  it("uses the current time for an unfinished run", () => {
    expect(
      formatRunDuration(new Date(now - 12 * minute), null, now),
    ).toBe("12m");
  });

  it("uses the finish time for a closed run", () => {
    expect(
      formatRunDuration(
        new Date(now - 12 * minute),
        new Date(now - 4 * minute),
        now,
      ),
    ).toBe("8m");
  });

  it("never returns a negative duration", () => {
    expect(
      formatRunDuration(
        new Date(now),
        new Date(now - 5 * minute),
        now,
      ),
    ).toBe("<1m");
  });

  it("formats step latency with grouping", () => {
    expect(formatStepLatency(820)).toBe("820 ms");
    expect(formatStepLatency(2384)).toBe("2,384 ms");
    expect(formatStepLatency(Number.NaN)).toBe("n/a");
  });
});

describe("citation context", () => {
  it("identifies deploy, log and metric references", () => {
    expect(citationKind("deploy#441")).toBe("deploy");
    expect(citationKind("log#8841")).toBe("log");
    expect(citationKind("metric:db_pool_wait_p99")).toBe("metric");
    expect(citationKind("runbook#12")).toBe("source");
  });

  it("returns a readable label and honest description", () => {
    expect(citationContext("metric:db_pool_wait_p99")).toEqual({
      kind: "metric",
      label: "Metric",
      reference: "metric:db_pool_wait_p99",
      description: "Metric series referenced by the agent run.",
    });
  });

  it("builds stable anchors from citation text", () => {
    expect(citationAnchor("deploy#441")).toBe("source-deploy-441");
    expect(citationAnchor("metric:db_pool_wait_p99")).toBe(
      "source-metric-db-pool-wait-p99",
    );
    expect(citationAnchor("!!!")).toBe("source-reference");
  });

  it("trims and de-duplicates citations", () => {
    expect(
      uniqueCitations([" deploy#441 ", "deploy#441", "", "log#8841"]),
    ).toEqual(["deploy#441", "log#8841"]);
  });
});
