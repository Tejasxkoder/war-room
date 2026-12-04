"use server";

import { revalidatePath } from "next/cache";

import { buildSeedData } from "../../../prisma/seed-data";
import {
  BENCHMARK_SUITE_ID,
  type BenchmarkRerunState,
} from "@/lib/benchmarks";
import { getSession } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

export async function replayBenchmark(
  _previous: BenchmarkRerunState,
): Promise<BenchmarkRerunState> {
  void _previous;
  const session = await getSession();

  if (!session) {
    return { status: "error", message: "Sign in to replay the benchmark." };
  }

  const fixture = buildSeedData(Date.now()).benchmark;
  const ranAt = new Date();

  try {
    await getDb().$transaction(async (tx) => {
      await tx.benchmarkScenario.deleteMany({
        where: { suiteId: BENCHMARK_SUITE_ID },
      });
      await tx.benchmarkSuite.upsert({
        where: { id: BENCHMARK_SUITE_ID },
        create: {
          id: BENCHMARK_SUITE_ID,
          name: fixture.name,
          ranAt,
        },
        update: {
          name: fixture.name,
          ranAt,
        },
      });
      await tx.benchmarkScenario.createMany({
        data: fixture.scenarios.map((scenario) => ({
          ...scenario,
          suiteId: BENCHMARK_SUITE_ID,
        })),
      });
    });

    revalidatePath("/benchmarks");
    return {
      status: "success",
      message:
        "Suite replayed from the seeded answers. Results match the seed.",
    };
  } catch {
    return {
      status: "error",
      message: "Could not replay the suite. Try again.",
    };
  }
}
