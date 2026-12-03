import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";
import {
  buildIncidentWhere,
  meanResolveMs,
  type ActiveIncidentView,
  type IncidentFilters,
  type IncidentView,
  type RecentEventView,
} from "@/lib/incidents";

const incidentListSelect = {
  id: true,
  title: true,
  severity: true,
  status: true,
  startedAt: true,
  resolvedAt: true,
  owner: true,
  services: { select: { service: { select: { name: true } } } },
} satisfies Prisma.IncidentSelect;

const activeIncidentSelect = {
  id: true,
  title: true,
  severity: true,
  status: true,
  startedAt: true,
  resolvedAt: true,
  owner: true,
  impact: true,
  confidence: true,
  services: { select: { service: { select: { name: true } } } },
  runs: {
    orderBy: { startedAt: "desc" },
    take: 1,
    select: { status: true, confidence: true },
  },
  approvals: {
    where: { status: "pending" },
    orderBy: { requestedAt: "desc" },
    take: 1,
    select: { action: true, detail: true, requestedBy: true },
  },
} satisfies Prisma.IncidentSelect;

function serviceNames(row: {
  services: { service: { name: string } }[];
}): string[] {
  return row.services
    .map((entry) => entry.service.name)
    .sort((left, right) => left.localeCompare(right));
}

export type IncidentListResult = {
  incidents: IncidentView[];
  now: number;
};

export async function listIncidents(
  filters: IncidentFilters,
): Promise<IncidentListResult> {
  await connection();
  const now = Date.now();
  const rows = await readWithRetry(() =>
    getDb().incident.findMany({
      where: buildIncidentWhere(filters),
      orderBy: [{ severity: "asc" }, { startedAt: "desc" }],
      select: incidentListSelect,
    }),
  );

  return {
    incidents: rows.map((row) => ({ ...row, services: serviceNames(row) })),
    now,
  };
}

export type OverviewData = {
  now: number;
  openCount: number;
  resolvedCount: number;
  meanResolveMs: number | null;
  unhealthyServices: { name: string; status: string }[];
  pendingApprovalCount: number;
  pendingApprovalAction: string | null;
  active: ActiveIncidentView | null;
  recentEvents: RecentEventView[];
};

export async function getOverviewData(): Promise<OverviewData> {
  await connection();
  const db = getDb();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    openCount,
    resolvedWeek,
    unhealthyServices,
    pendingApprovalCount,
    pendingApprovalRow,
    activeRow,
    eventRows,
  ] = await readWithRetry(() =>
    Promise.all([
      db.incident.count({ where: { status: "open" } }),
      db.incident.findMany({
        where: { status: "resolved", resolvedAt: { gte: weekAgo } },
        select: { startedAt: true, resolvedAt: true },
      }),
      db.service.findMany({
        where: { status: { not: "ok" } },
        orderBy: { name: "asc" },
        select: { name: true, status: true },
      }),
      db.approval.count({ where: { status: "pending" } }),
      db.approval.findFirst({
        where: { status: "pending" },
        orderBy: { requestedAt: "desc" },
        select: { action: true },
      }),
      db.incident.findFirst({
        where: { status: "open" },
        orderBy: { startedAt: "desc" },
        select: activeIncidentSelect,
      }),
      db.event.findMany({
        orderBy: { at: "desc" },
        take: 5,
        select: {
          id: true,
          at: true,
          actorName: true,
          actorType: true,
          kind: true,
          text: true,
          incident: { select: { id: true, title: true, severity: true } },
        },
      }),
    ]),
  );

  const latestRun = activeRow?.runs[0] ?? null;
  const approval = activeRow?.approvals[0] ?? null;

  const active: ActiveIncidentView | null = activeRow
    ? {
        id: activeRow.id,
        title: activeRow.title,
        severity: activeRow.severity,
        status: activeRow.status,
        startedAt: activeRow.startedAt,
        resolvedAt: activeRow.resolvedAt,
        owner: activeRow.owner,
        impact: activeRow.impact,
        services: serviceNames(activeRow),
        confidence: latestRun?.confidence ?? activeRow.confidence,
        runStatus: latestRun?.status ?? null,
        approval: approval
          ? {
              action: approval.action,
              detail: approval.detail,
              requestedBy: approval.requestedBy,
            }
          : null,
      }
    : null;

  return {
    now: now.getTime(),
    openCount,
    resolvedCount: resolvedWeek.length,
    meanResolveMs: meanResolveMs(resolvedWeek),
    unhealthyServices,
    pendingApprovalCount,
    pendingApprovalAction: pendingApprovalRow?.action ?? null,
    active,
    recentEvents: eventRows.map((event) => ({
      id: event.id,
      at: event.at,
      actorName: event.actorName,
      actorType: event.actorType,
      kind: event.kind,
      text: event.text,
      incidentId: event.incident.id,
      incidentTitle: event.incident.title,
      severity: event.incident.severity,
    })),
  };
}
