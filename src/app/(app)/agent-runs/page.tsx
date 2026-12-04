import type { Metadata } from "next";
import {
  CircleDollarSign,
  ListChecks,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { AgentRunsTable } from "@/components/agent/agent-runs-table";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/overview/kpi-card";
import { listAgentRuns } from "@/lib/agent-runs-data";
import { formatCost } from "@/lib/room";

export const metadata: Metadata = { title: "Agent runs" };
export const instant = false;

export default async function AgentRunsPage() {
  const { runs, now } = await listAgentRuns();
  const waiting = runs.filter(
    (run) => run.status === "waiting_approval",
  ).length;
  const done = runs.filter((run) => run.status === "done").length;
  const totalSteps = runs.reduce((total, run) => total + run.steps, 0);
  const totalCost = runs.reduce((total, run) => total + run.costUsd, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Agent runs"
        description="Every investigation the agent has run: the verdict, the tool trace, the evidence and the cost."
        meta={
          <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
            Seeded demo data
          </span>
        }
      />

      <section
        aria-label="Agent run summary"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          label="Runs"
          value={String(runs.length)}
          hint={`${done} done, ${waiting} waiting on a human`}
          icon={Sparkles}
        />
        <KpiCard
          label="Waiting on a human"
          value={String(waiting)}
          hint={
            waiting > 0
              ? "A decision is needed before the run can close"
              : "No run is waiting"
          }
          icon={ShieldCheck}
        />
        <KpiCard
          label="Tool steps"
          value={String(totalSteps)}
          hint="Across every seeded run"
          icon={ListChecks}
        />
        <KpiCard
          label="Total cost"
          value={formatCost(totalCost)}
          hint="Seeded model cost, not a live bill"
          icon={CircleDollarSign}
        />
      </section>

      <section aria-labelledby="run-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="run-list-title" className="text-lg font-semibold">
              All runs
            </h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Newest first. Open any run for every tool step, latency and source
              reference.
            </p>
          </div>
          <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
            {runs.length} total
          </span>
        </div>

        {runs.length === 0 ? (
          <div className="border-border-strong bg-card mt-4 rounded-lg border p-6">
            <p className="text-sm font-semibold">No agent runs yet</p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Run `pnpm db:seed` to load the demo investigations.
            </p>
          </div>
        ) : (
          <div className="mt-4">
            <AgentRunsTable runs={runs} now={now} />
          </div>
        )}
      </section>
    </div>
  );
}
