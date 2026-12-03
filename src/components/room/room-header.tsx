import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ServiceChips } from "@/components/incidents/service-chips";
import { SeverityBadge } from "@/components/incidents/severity-badge";
import { StatusBadge } from "@/components/incidents/status-badge";
import {
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatRelativeTime,
} from "@/lib/incidents";
import type { RoomIncidentView } from "@/lib/room";

export function RoomHeader({
  incident,
  now,
}: {
  incident: RoomIncidentView;
  now: number;
}) {
  const startedAt = new Date(incident.startedAt);
  const resolvedAt = incident.resolvedAt ? new Date(incident.resolvedAt) : null;
  const elapsed = elapsedMs(startedAt, resolvedAt, now);

  return (
    <header>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/incidents"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm text-xs transition-colors duration-200 focus-visible:ring-[3px] focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          All incidents
        </Link>
        <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
          Seeded demo data
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <SeverityBadge severity={incident.severity} />
        <StatusBadge status={incident.status} />
        <span className="text-dim font-mono text-[11px]">{incident.id}</span>
      </div>

      <p className="text-primary mt-4 font-mono text-[11px] tracking-[0.18em] uppercase">
        Live room
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {incident.title}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
        {incident.impact}
      </p>

      <ServiceChips services={incident.services} className="mt-4" />

      <dl className="border-border-soft mt-6 grid gap-4 border-t pt-4 sm:grid-cols-3">
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            Owner
          </dt>
          <dd className="mt-1 text-sm">{incident.owner}</dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            Started
          </dt>
          <dd className="mt-1 text-sm">
            <time
              dateTime={incident.startedAt}
              title={formatDateTime(startedAt)}
            >
              {formatRelativeTime(startedAt, now)}
            </time>
          </dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
            {resolvedAt ? "Resolved in" : "Elapsed"}
          </dt>
          <dd className="mt-1 font-mono text-sm">{formatDuration(elapsed)}</dd>
        </div>
      </dl>
    </header>
  );
}
