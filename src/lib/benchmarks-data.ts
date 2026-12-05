import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import { BENCHMARK_SUITE_ID, type BenchmarkSuiteView } from "@/lib/benchmarks";
import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";

const suiteSelect = {
  id: true,
  name: true,
  ranAt: true,
  scenarios: {
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      verdict: true,
      points: true,
      steps: true,
      cost: true,
      evidence: true,
    },
  },
} satisfies Prisma.BenchmarkSuiteSelect;

export type BenchmarkSuiteResult = {
  suite: BenchmarkSuiteView;
  now: number;
};

export async function getBenchmarkSuite(): Promise<BenchmarkSuiteResult | null> {
  await connection();
  const now = Date.now();

  const suite = await readWithRetry(() =>
    getDb().benchmarkSuite.findUnique({
      where: { id: BENCHMARK_SUITE_ID },
      select: suiteSelect,
    }),
  );

  return suite ? { suite, now } : null;
}
