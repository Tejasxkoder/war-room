import Link from "next/link";

import {
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatRelativeTime,
  type IncidentView,
} from "@/lib/incidents";

import { ServiceChips } from "./service-chips";
import { SeverityBadge } from "./severity-badge";
import { StatusBadge } from "./status-badge";

function Duration({ incident, now }: { incident: IncidentView; now: number }) {
  const elapsed = elapsedMs(incident.startedAt, incident.resolvedAt, now);

  if (incident.resolvedAt) {
    return <span className="font-mono">{formatDuration(elapsed)}</span>;
  }

  return (
    <span className="whitespace-nowrap">
      <span className="text-primary">Ongoing</span>
      <span className="text-dim ml-1 font-mono text-xs">
        {formatDuration(elapsed)}
      </span>
    </span>
  );
}

function IncidentTitle({ incident }: { incident: IncidentView }) {
  return (
    <div className="min-w-0">
      <Link
        href={`/incidents/${incident.id}`}
        className="focus-visible:ring-ring hover:text-primary rounded-sm font-medium break-words focus-visible:ring-[3px] focus-visible:outline-none"
      >
        {incident.title}
      </Link>
      <p className="text-dim mt-1 font-mono text-[11px]">{incident.id}</p>
    </div>
  );
}

export function IncidentTable({
  incidents,
  now,
}: {
  incidents: IncidentView[];
  now: number;
}) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <ul className="divide-border-soft divide-y md:hidden">
        {incidents.map((incident) => (
          <li key={incident.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <IncidentTitle incident={incident} />
              <SeverityBadge
                severity={incident.severity}
                className="shrink-0"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <StatusBadge status={incident.status} />
              <span className="text-dim">
                <Duration incident={incident} now={now} />
              </span>
              <span className="text-dim">{incident.owner}</span>
            </div>
            <ServiceChips services={incident.services} className="mt-3" />
          </li>
        ))}
      </ul>

      <div
        role="region"
        aria-label="Incident results"
        tabIndex={0}
        className="focus-visible:ring-ring hidden overflow-x-auto focus-visible:ring-[3px] focus-visible:outline-none md:block"
      >
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <caption className="sr-only">
            Incidents, most severe first. Open incidents show their running
            duration.
          </caption>
          <thead>
            <tr className="border-border-soft border-b">
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Incident
              </th>
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Severity
              </th>
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Status
              </th>
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Services
              </th>
              <th
                scope="col"
                className="text-dim hidden px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase lg:table-cell"
              >
                Owner
              </th>
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Started
              </th>
              <th
                scope="col"
                className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              >
                Duration
              </th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <tr
                key={incident.id}
                className="border-border-soft hover:bg-surface-2/50 border-b transition-colors duration-200 last:border-0"
              >
                <td className="max-w-[340px] px-4 py-3 align-top">
                  <IncidentTitle incident={incident} />
                </td>
                <td className="px-4 py-3 align-top">
                  <SeverityBadge severity={incident.severity} />
                </td>
                <td className="px-4 py-3 align-top">
                  <StatusBadge status={incident.status} />
                </td>
                <td className="max-w-[240px] px-4 py-3 align-top">
                  <ServiceChips services={incident.services} />
                </td>
                <td className="text-muted-foreground hidden px-4 py-3 align-top lg:table-cell">
                  {incident.owner}
                </td>
                <td className="text-muted-foreground px-4 py-3 align-top whitespace-nowrap">
                  <time
                    dateTime={incident.startedAt.toISOString()}
                    title={formatDateTime(incident.startedAt)}
                  >
                    {formatRelativeTime(incident.startedAt, now)}
                  </time>
                </td>
                <td className="px-4 py-3 align-top">
                  <Duration incident={incident} now={now} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
