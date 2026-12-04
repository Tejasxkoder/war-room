export const BENCHMARK_SUITE_ID = "incidentbench-v0.1";

export type BenchmarkScenarioView = {
  id: string;
  name: string;
  verdict: string;
  points: number;
  steps: number;
  cost: number;
  evidence: boolean;
};

export type BenchmarkSuiteView = {
  id: string;
  name: string;
  ranAt: Date;
  scenarios: BenchmarkScenarioView[];
};

export type BenchmarkSummary = {
  total: number;
  correct: number;
  partial: number;
  wrong: number;
  other: number;
  accuracy: number;
  totalPoints: number;
  weightedScore: number;
  totalCost: number;
  costPerIncident: number;
  totalSteps: number;
  evidenceCount: number;
  evidenceRate: number;
};

export type BenchmarkRerunState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const INITIAL_BENCHMARK_RERUN_STATE: BenchmarkRerunState = {
  status: "idle",
  message: "Replay restores the seeded answers. It does not call a live model.",
};

export function summarizeBenchmark(
  scenarios: BenchmarkScenarioView[],
): BenchmarkSummary {
  const total = scenarios.length;
  let correct = 0;
  let partial = 0;
  let wrong = 0;
  let other = 0;
  let totalPoints = 0;
  let totalCost = 0;
  let totalSteps = 0;
  let evidenceCount = 0;

  for (const scenario of scenarios) {
    if (scenario.verdict === "correct") correct += 1;
    else if (scenario.verdict === "partial") partial += 1;
    else if (scenario.verdict === "wrong") wrong += 1;
    else other += 1;

    totalPoints += Number.isFinite(scenario.points) ? scenario.points : 0;
    totalCost += Number.isFinite(scenario.cost) ? scenario.cost : 0;
    totalSteps += Number.isFinite(scenario.steps) ? scenario.steps : 0;
    if (scenario.evidence) evidenceCount += 1;
  }

  return {
    total,
    correct,
    partial,
    wrong,
    other,
    accuracy: total > 0 ? correct / total : 0,
    totalPoints,
    weightedScore: total > 0 ? totalPoints / total : 0,
    totalCost,
    costPerIncident: total > 0 ? totalCost / total : 0,
    totalSteps,
    evidenceCount,
    evidenceRate: total > 0 ? evidenceCount / total : 0,
  };
}

export function formatAccuracy(value: number): string {
  if (!Number.isFinite(value)) return "0%";

  const percent = Math.round(value * 1000) / 10;
  return `${Number.isInteger(percent) ? percent.toFixed(0) : percent.toFixed(1)}%`;
}

export function formatPoints(points: number): string {
  if (!Number.isFinite(points)) return "0";

  const rounded = Math.round(points * 100) / 100;
  return `${rounded > 0 ? "+" : ""}${rounded}`;
}
