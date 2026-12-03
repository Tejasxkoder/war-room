import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  hasIncidentFilters,
  severityMeta,
  statusMeta,
  type IncidentFilters as Filters,
} from "@/lib/incidents";

const FIELD =
  "border-border-strong bg-surface-2 text-foreground placeholder:text-dim focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-[13px] outline-none transition-colors duration-200 focus-visible:ring-[3px]";

export function IncidentFilters({ filters }: { filters: Filters }) {
  const active = hasIncidentFilters(filters);

  return (
    <form
      action="/incidents"
      method="get"
      aria-label="Filter incidents"
      className="border-border bg-card rounded-lg border p-3 sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="incident-search"
            className="text-dim mb-1.5 block font-mono text-[11px] tracking-[0.14em] uppercase"
          >
            Search
          </label>
          <input
            id="incident-search"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Title, impact or service"
            autoComplete="off"
            className={FIELD}
          />
        </div>

        <div className="lg:w-[160px]">
          <label
            htmlFor="incident-status"
            className="text-dim mb-1.5 block font-mono text-[11px] tracking-[0.14em] uppercase"
          >
            Status
          </label>
          <select
            id="incident-status"
            name="status"
            defaultValue={filters.status === "all" ? "" : filters.status}
            className={FIELD}
          >
            <option value="">All statuses</option>
            {INCIDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusMeta(status).label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:w-[190px]">
          <label
            htmlFor="incident-severity"
            className="text-dim mb-1.5 block font-mono text-[11px] tracking-[0.14em] uppercase"
          >
            Severity
          </label>
          <select
            id="incident-severity"
            name="severity"
            defaultValue={
              filters.severity === "all" ? "" : String(filters.severity)
            }
            className={FIELD}
          >
            <option value="">All severities</option>
            {INCIDENT_SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                SEV {severity} · {severityMeta(severity).label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" size="sm">
            Apply filters
          </Button>
          {active ? (
            <Link
              href="/incidents"
              className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-md px-2 py-2 text-sm transition-colors duration-200 focus-visible:ring-[3px] focus-visible:outline-none"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
