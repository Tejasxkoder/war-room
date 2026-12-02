import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Incidents" };
export const instant = false;

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = raw?.trim().slice(0, 80);

  return (
    <SectionPlaceholder
      eyebrow="Workspace"
      title="Incidents"
      description="Every incident, its severity, the services it touched, and how long it ran."
      build="Build 06"
      points={[
        "Sortable incident table",
        "Severity and status filters",
        "Search across titles and services",
        "Rows that keep long titles readable",
      ]}
      note={
        query
          ? `Search is wired. Results for "${query}" arrive with the incident table in Build 06.`
          : undefined
      }
    />
  );
}
