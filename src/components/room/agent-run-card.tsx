import { Bot } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/incidents";
import {
  formatCost,
  formatTokens,
  verdictLabel,
  type RoomRunView,
} from "@/lib/room";

import { CitationChips } from "./citation-chips";

export function AgentRunCard({
  run,
  now,
}: {
  run: RoomRunView | null;
  now: number;
}) {
  return (
    <section
      aria-labelledby="agent-run-title"
      className="border-border bg-card rounded-lg border p-5"
    >
      <div className="flex items-center gap-2">
        <Bot aria-hidden="true" className="text-primary size-4" />
        <h2 id="agent-run-title" className="text-sm font-semibold">
          Agent read
        </h2>
      </div>

      {run ? (
        <>
          <p className="text-dim mt-1 font-mono text-[10px] tracking-[0.1em] uppercase">
            Latest run, {formatRelativeTime(new Date(run.startedAt), now)}
          </p>
          <p className="mt-3 text-sm font-semibold">
            {verdictLabel(run.verdict)}
          </p>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            {run.rootCause}
          </p>

          <dl className="border-border-soft mt-4 grid grid-cols-3 gap-3 border-t pt-4">
            <div>
              <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                Confidence
              </dt>
              <dd className="mt-1 font-mono text-sm">
                {Math.round(run.confidence * 100)}%
              </dd>
            </div>
            <div>
              <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                Steps
              </dt>
              <dd className="mt-1 font-mono text-sm">{run.steps}</dd>
            </div>
            <div>
              <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
                Cost
              </dt>
              <dd className="mt-1 font-mono text-sm">
                {formatCost(run.costUsd)}
              </dd>
            </div>
          </dl>

          <div className="text-dim mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span>{formatTokens(run.tokens)} tokens</span>
            <span className="font-mono text-[10px]">{run.id}</span>
          </div>

          <CitationChips citations={run.citations} className="mt-4" />

          <Button asChild variant="outline" size="sm" className="mt-4 w-full">
            <Link href={`/agent-runs/${run.id}`}>Open full trace</Link>
          </Button>
        </>
      ) : (
        <p className="text-muted-foreground mt-4 text-sm leading-6">
          No agent run yet. The agent has not investigated this incident.
        </p>
      )}
    </section>
  );
}
