import type { Metadata } from "next";
import { Inbox, SearchX } from "lucide-react";
import Link from "next/link";

import { IncidentFilters } from "@/components/incidents/incident-filters";
import { IncidentTable } from "@/components/incidents/incident-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { hasIncidentFilters, parseIncidentFilters } from "@/lib/incidents";
import { listIncidents } from "@/lib/incidents-data";

export const metadata: Metadata = { title: "Incidents" };
export const instant = false;

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    severity?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const filters = parseIncidentFilters(params);
  const { incidents, now } = await listIncidents(filters);
  const filtered = hasIncidentFilters(filters);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Incidents"
        description="Every incident, its severity, the services it touched, and how long it ran."
      />

      <IncidentFilters filters={filters} />

      <section aria-labelledby="incident-results-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="incident-results-title" className="text-sm font-semibold">
            {incidents.length}{" "}
            {incidents.length === 1 ? "incident" : "incidents"}
            {filtered
              ? incidents.length === 1
                ? " matches these filters"
                : " match these filters"
              : " in the room"}
          </h2>
          {incidents.length > 0 ? (
            <p className="text-dim font-mono text-[10px] tracking-[0.14em] uppercase">
              Most severe first
            </p>
          ) : null}
        </div>

        {incidents.length > 0 ? (
          <IncidentTable incidents={incidents} now={now} />
        ) : (
          <div className="border-border bg-card rounded-lg border p-10 text-center">
            {filtered ? (
              <SearchX aria-hidden="true" className="text-dim mx-auto size-6" />
            ) : (
              <Inbox aria-hidden="true" className="text-dim mx-auto size-6" />
            )}
            <h3 className="mt-3 text-sm font-semibold">
              {filtered
                ? "No incidents match these filters"
                : "No incidents yet"}
            </h3>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              {filtered
                ? "Try a different search, status or severity."
                : "Alerts that fire will land here with their severity and services."}
            </p>
            {filtered ? (
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link href="/incidents">Clear filters</Link>
              </Button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
