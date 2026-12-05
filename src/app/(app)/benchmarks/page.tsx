import type { Metadata } from "next";
import {
  CircleCheck,
  CircleDollarSign,
  FileText,
  ListChecks,
} from "lucide-react";

import { BenchmarkRerun } from "@/components/benchmarks/benchmark-rerun";
import { BenchmarkScorecard } from "@/components/benchmarks/scorecard";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/overview/kpi-card";
import { formatAccuracy, summarizeBenchmark } from "@/lib/benchmarks";
import { getBenchmarkSuite } from "@/lib/benchmarks-data";
import { formatCost } from "@/lib/room";

export const metadata: Metadata = { title: "Benchmarks" };
export const instant = false;

export default async function BenchmarksPage() {
  const result = await getBenchmarkSuite();
  const suite = result?.suite ?? null;
  const now = result?.now ?? 0;
  const summary = suite ? summarizeBenchmark(suite.scenarios) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Benchmarks"
        description="A fixed set of incidents with known answers, measured with the same scoring rules every time."
        meta={
          <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
            Seeded demo data
          </span>
        }
      />

      {suite && summary ? (
        <>
          <section
            aria-label="Benchmark summary"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            <KpiCard
              label="Accuracy"
              value={formatAccuracy(summary.accuracy)}
              hint={`${summary.correct} correct, ${summary.partial} partial, ${summary.wrong} wrong`}
              icon={CircleCheck}
            />
            <KpiCard
              label="Weighted score"
              value={formatAccuracy(summary.weightedScore)}
              hint="Correct 1, partial 0.5, wrong -0.5"
              icon={ListChecks}
            />
            <KpiCard
              label="Cost per incident"
              value={formatCost(summary.costPerIncident)}
              hint={`${formatCost(summary.totalCost)} across ${summary.total} scenarios`}
              icon={CircleDollarSign}
            />
            <KpiCard
              label="Evidence"
              value={`${summary.evidenceCount}/${summary.total}`}
              hint="Scenarios with at least one citation"
              icon={FileText}
            />
          </section>

          <section aria-labelledby="scorecard-title">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 id="scorecard-title" className="text-lg font-semibold">
                  Scorecard
                </h2>
                <p className="text-muted-foreground mt-1 max-w-2xl text-sm leading-6">
                  Every seeded scenario, including the misses. Replay restores
                  the same answers and does not call a live model.
                </p>
              </div>
              <BenchmarkRerun />
            </div>

            <div className="mt-4">
              <BenchmarkScorecard suite={suite} now={now} />
            </div>
          </section>
        </>
      ) : (
        <div className="border-border-strong bg-card rounded-lg border p-6">
          <p className="text-sm font-semibold">No benchmark suite yet</p>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            Run `pnpm db:seed` to load the twelve demo scenarios.
          </p>
        </div>
      )}
    </div>
  );
}
