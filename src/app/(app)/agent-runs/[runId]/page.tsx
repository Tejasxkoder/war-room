import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CitationLinks, SourceContext } from "@/components/agent/citation";
import { RunStatusBadge, VerdictBadge } from "@/components/agent/run-badges";
import { RunTrace } from "@/components/agent/run-trace";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { formatRunDuration } from "@/lib/agent-runs";
import { getAgentRunDetail } from "@/lib/agent-runs-data";
import { formatDateTime } from "@/lib/incidents";
import { formatCost, formatTokens } from "@/lib/room";

type RunPageProps = {
  params: Promise<{ runId: string }>;
};

export const instant = false;

export async function generateMetadata({
  params,
}: RunPageProps): Promise<Metadata> {
  const { runId } = await params;
  return { title: `Agent run ${runId}` };
}

export default async function AgentRunPage({ params }: RunPageProps) {
  const { runId } = await params;
  const run = await getAgentRunDetail(runId);

  if (!run) notFound();

  const confidence = Math.round(run.confidence * 100);
  const duration = formatRunDuration(run.startedAt, run.finishedAt);

  return (
    <div className="space-y-5">
      <Link
        href="/agent-runs"
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm text-xs transition-colors duration-200 focus-visible:ring-[3px] focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Agent runs
      </Link>

      <PageHeader
        eyebrow="System / Agent run"
        title={run.id}
        description={`Investigation for ${run.incidentTitle}. The trace below shows every tool call, latency and source reference.`}
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <RunStatusBadge status={run.status} />
            <VerdictBadge verdict={run.verdict} />
          </div>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="trace-title"
          className="border-border bg-card rounded-lg border"
        >
          <div className="border-border-soft flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5">
            <div>
              <h2 id="trace-title" className="text-sm font-semibold">
                Tool trace
              </h2>
              <p className="text-muted-foreground mt-1 text-xs leading-5">
                Every tool, summary and latency in order.
              </p>
            </div>
            <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
              {run.trace.length} steps
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <RunTrace steps={run.trace} />
          </div>
        </section>

        <aside className="order-first space-y-4 xl:order-none">
          <section
            aria-labelledby="run-summary-title"
            className="border-border bg-card rounded-lg border p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="run-summary-title" className="text-sm font-semibold">
                Run summary
              </h2>
              <span className="text-dim font-mono text-[10px]">
                {run.incidentId}
              </span>
            </div>

            <p className="text-muted-foreground mt-3 text-sm leading-6">
              {run.rootCause}
            </p>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Confidence
                </span>
                <span className="font-mono">{confidence}%</span>
              </div>
              <div
                role="progressbar"
                aria-label="Agent confidence"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={confidence}
                className="bg-surface-3 mt-2 h-1.5 overflow-hidden rounded-full"
              >
                <div
                  className="bg-primary h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>

            <dl className="border-border-soft mt-4 grid grid-cols-2 gap-3 border-t pt-4">
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Steps
                </dt>
                <dd className="mt-1 font-mono text-sm">{run.steps}</dd>
              </div>
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Tokens
                </dt>
                <dd className="mt-1 font-mono text-sm">
                  {formatTokens(run.tokens)}
                </dd>
              </div>
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Cost
                </dt>
                <dd className="mt-1 font-mono text-sm">
                  {formatCost(run.costUsd)}
                </dd>
              </div>
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Duration
                </dt>
                <dd className="mt-1 font-mono text-sm">{duration}</dd>
              </div>
            </dl>

            <dl className="border-border-soft mt-4 space-y-2 border-t pt-4 text-xs">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-dim">Started</dt>
                <dd className="text-right">
                  <time dateTime={run.startedAt.toISOString()}>
                    {formatDateTime(run.startedAt)}
                  </time>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-dim">Finished</dt>
                <dd className="text-right">
                  {run.finishedAt ? (
                    <time dateTime={run.finishedAt.toISOString()}>
                      {formatDateTime(run.finishedAt)}
                    </time>
                  ) : (
                    "Still running"
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-dim">Incident</dt>
                <dd className="text-right">
                  <Link
                    href={`/incidents/${run.incidentId}`}
                    className="hover:text-primary focus-visible:ring-ring rounded-sm break-words focus-visible:ring-[3px] focus-visible:outline-none"
                  >
                    {run.incidentTitle}
                  </Link>
                </dd>
              </div>
            </dl>

            <div className="border-border-soft mt-4 border-t pt-4">
              <p className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                Citations
              </p>
              <CitationLinks citations={run.citations} className="mt-2" />
            </div>

            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <Link href={`/incidents/${run.incidentId}`}>
                Open incident room
              </Link>
            </Button>
          </section>
        </aside>
      </div>

      <SourceContext citations={run.citations} />
    </div>
  );
}
