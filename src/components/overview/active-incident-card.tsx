import { CircleCheck } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatRelativeTime,
  type ActiveIncidentView,
} from "@/lib/incidents";

import { ServiceChips } from "@/components/incidents/service-chips";
import { SeverityBadge } from "@/components/incidents/severity-badge";
import { StatusBadge } from "@/components/incidents/status-badge";

export function ActiveIncidentCard({
  incident,
  now,
}: {
  incident: ActiveIncidentView | null;
  now: number;
}) {
  if (!incident) {
    return (
      <section
        aria-labelledby="active-incident-title"
        className="border-border bg-card rounded-lg border p-6"
      >
        <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
          Active incident
        </p>
        <div className="mt-6 flex items-start gap-3">
          <CircleCheck aria-hidden="true" className="text-dim mt-0.5 size-5" />
          <div>
            <h2 id="active-incident-title" className="text-lg font-semibold">
              No open incidents
            </h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              The room is quiet. New alerts will appear here with the agent
              steps that follow them.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const elapsed = elapsedMs(incident.startedAt, incident.resolvedAt, now);
  const confidence = Math.round((incident.confidence ?? 0) * 100);

  return (
    <section
      aria-labelledby="active-incident-title"
      className="border-border bg-card rounded-lg border p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          <span className="text-dim font-mono text-[11px]">{incident.id}</span>
        </div>
        <p className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
          Started{" "}
          <time
            dateTime={incident.startedAt.toISOString()}
            title={formatDateTime(incident.startedAt)}
          >
            {formatRelativeTime(incident.startedAt, now)}
          </time>
        </p>
      </div>

      <h2
        id="active-incident-title"
        className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl"
      >
        {incident.title}
      </h2>
      <p className="text-muted-foreground mt-2 text-sm leading-6">
        {incident.impact}
      </p>

      <ServiceChips services={incident.services} className="mt-4" />

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            Owner
          </dt>
          <dd className="mt-1 text-sm">{incident.owner}</dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            Elapsed
          </dt>
          <dd className="mt-1 font-mono text-sm">{formatDuration(elapsed)}</dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            Agent confidence
          </dt>
          <dd className="mt-1 flex items-center gap-2">
            <span className="font-mono text-sm">{confidence}%</span>
            <div
              role="progressbar"
              aria-label="Agent confidence"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={confidence}
              className="bg-surface-3 h-1.5 min-w-16 flex-1 overflow-hidden rounded-full"
            >
              <div
                className="bg-primary h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${confidence}%` }}
              />
            </div>
          </dd>
        </div>
      </dl>

      {incident.approval ? (
        <div className="border-accent-line bg-accent-soft mt-6 rounded-md border p-4">
          <p className="text-primary font-mono text-[10px] tracking-[0.14em] uppercase">
            Waiting on a human
          </p>
          <p className="mt-1 text-sm font-semibold">
            {incident.approval.action}
          </p>
          <p className="text-muted-foreground mt-1 text-xs leading-5">
            {incident.approval.detail}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button asChild size="sm">
              <Link href={`/incidents/${incident.id}`}>Open the room</Link>
            </Button>
            <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
              Timeline in Build 07
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-dim text-xs">No approval waiting.</p>
          <Button asChild variant="outline" size="sm">
            <Link href={`/incidents/${incident.id}`}>Open the room</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
