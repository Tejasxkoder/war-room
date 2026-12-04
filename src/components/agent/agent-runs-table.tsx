import Link from "next/link";

import { formatDateTime, formatRelativeTime } from "@/lib/incidents";
import { formatCost, formatTokens } from "@/lib/room";
import type { AgentRunSummary } from "@/lib/agent-runs";

import { RunStatusBadge, VerdictBadge } from "./run-badges";

function RunId({ run }: { run: AgentRunSummary }) {
  return (
    <Link
      href={`/agent-runs/${run.id}`}
      className="focus-visible:ring-ring hover:text-primary rounded-sm font-mono text-xs focus-visible:ring-[3px] focus-visible:outline-none"
    >
      {run.id}
    </Link>
  );
}

function IncidentLink({ run }: { run: AgentRunSummary }) {
  return (
    <Link
      href={`/incidents/${run.incidentId}`}
      className="focus-visible:ring-ring hover:text-primary rounded-sm font-medium break-words focus-visible:ring-[3px] focus-visible:outline-none"
    >
      {run.incidentTitle}
    </Link>
  );
}

function Started({ run, now }: { run: AgentRunSummary; now: number }) {
  return (
    <time
      dateTime={run.startedAt.toISOString()}
      title={formatDateTime(run.startedAt)}
      className="whitespace-nowrap"
    >
      {formatRelativeTime(run.startedAt, now)}
    </time>
  );
}

export function AgentRunsTable({
  runs,
  now,
}: {
  runs: AgentRunSummary[];
  now: number;
}) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <ul className="divide-border-soft divide-y md:hidden">
        {runs.map((run) => (
          <li key={run.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <RunId run={run} />
                <p className="mt-1 text-sm">
                  <IncidentLink run={run} />
                </p>
              </div>
              <VerdictBadge verdict={run.verdict} className="shrink-0" />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <RunStatusBadge status={run.status} />
              <span className="text-dim">
                <Started run={run} now={now} />
              </span>
              <span className="text-dim font-mono text-[10px]">
                {Math.round(run.confidence * 100)}% confidence
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Steps
                </dt>
                <dd className="mt-0.5 font-mono text-sm">{run.steps}</dd>
              </div>
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Tokens
                </dt>
                <dd className="mt-0.5 font-mono text-sm">
                  {formatTokens(run.tokens)}
                </dd>
              </div>
              <div>
                <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                  Cost
                </dt>
                <dd className="mt-0.5 font-mono text-sm">
                  {formatCost(run.costUsd)}
                </dd>
              </div>
            </dl>

            <p className="text-muted-foreground mt-3 line-clamp-2 text-xs leading-5">
              {run.rootCause}
            </p>
          </li>
        ))}
      </ul>

      <div
        role="region"
        aria-label="Agent run results"
        tabIndex={0}
        className="focus-visible:ring-ring hidden overflow-x-auto focus-visible:ring-[3px] focus-visible:outline-none md:block"
      >
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <caption className="sr-only">
            Agent runs, newest first, with status, verdict, confidence, tool
            steps, tokens, cost and start time.
          </caption>
          <thead>
            <tr className="border-border-soft border-b">
              {[
                "Run",
                "Incident",
                "Status",
                "Verdict",
                "Confidence",
                "Steps",
                "Tokens",
                "Cost",
                "Started",
              ].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                className="border-border-soft hover:bg-surface-2/50 border-b transition-colors duration-200 last:border-0"
              >
                <td className="px-4 py-3 align-top">
                  <RunId run={run} />
                </td>
                <td className="max-w-[280px] px-4 py-3 align-top">
                  <IncidentLink run={run} />
                </td>
                <td className="px-4 py-3 align-top">
                  <RunStatusBadge status={run.status} />
                </td>
                <td className="px-4 py-3 align-top">
                  <VerdictBadge verdict={run.verdict} />
                </td>
                <td className="px-4 py-3 align-top font-mono">
                  {Math.round(run.confidence * 100)}%
                </td>
                <td className="px-4 py-3 align-top font-mono">{run.steps}</td>
                <td className="px-4 py-3 align-top font-mono">
                  {formatTokens(run.tokens)}
                </td>
                <td className="px-4 py-3 align-top font-mono">
                  {formatCost(run.costUsd)}
                </td>
                <td className="text-muted-foreground px-4 py-3 align-top">
                  <Started run={run} now={now} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
