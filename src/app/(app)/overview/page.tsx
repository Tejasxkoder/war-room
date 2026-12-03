import type { Metadata } from "next";
import {
  Clock,
  Server,
  Sparkles,
  TriangleExclamationPoint,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { ActiveIncidentCard } from "@/components/overview/active-incident-card";
import { KpiCard } from "@/components/overview/kpi-card";
import { RecentActivity } from "@/components/overview/recent-activity";
import { formatDuration, formatRelativeTime } from "@/lib/incidents";
import { getOverviewData } from "@/lib/incidents-data";

export const metadata: Metadata = { title: "Overview" };
export const instant = false;

export default async function OverviewPage() {
  const data = await getOverviewData();
  const now = data.now;

  const openHint = data.active
    ? `Started ${formatRelativeTime(data.active.startedAt, now)}`
    : "Nothing open right now";
  const resolveHint =
    data.meanResolveMs === null
      ? "No incidents resolved in the last 7 days"
      : `${data.resolvedCount} resolved in the last 7 days`;
  const serviceHint =
    data.unhealthyServices.length === 0
      ? "Every service reports ok"
      : data.unhealthyServices
          .map((service) => `${service.name} ${service.status}`)
          .join(", ");
  const approvalHint = data.pendingApprovalAction ?? "No approvals waiting";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Overview"
        description="The room at a glance: what is on fire, who is on call, and what the agent is doing."
        meta={
          <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
            Seeded demo data
          </span>
        }
      />

      <section
        aria-label="Key numbers"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          label="Open incidents"
          value={String(data.openCount)}
          hint={openHint}
          icon={TriangleExclamationPoint}
        />
        <KpiCard
          label="Mean resolve time"
          value={
            data.meanResolveMs === null
              ? "n/a"
              : formatDuration(data.meanResolveMs)
          }
          hint={resolveHint}
          icon={Clock}
        />
        <KpiCard
          label="Services not ok"
          value={String(data.unhealthyServices.length)}
          hint={serviceHint}
          icon={Server}
        />
        <KpiCard
          label="Waiting on a human"
          value={String(data.pendingApprovalCount)}
          hint={approvalHint}
          icon={Sparkles}
        />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ActiveIncidentCard incident={data.active} now={now} />
        <RecentActivity events={data.recentEvents} now={now} />
      </div>
    </div>
  );
}
