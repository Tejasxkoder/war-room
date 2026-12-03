import { randomUUID } from "node:crypto";

import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";
import { serviceNames } from "@/lib/incidents";
import type {
  RoomApprovalView,
  RoomData,
  RoomEventView,
  RoomRunView,
} from "@/lib/room";

const roomEventSelect = {
  id: true,
  at: true,
  actorType: true,
  actorName: true,
  kind: true,
  text: true,
  citations: true,
} satisfies Prisma.EventSelect;

const roomApprovalSelect = {
  id: true,
  action: true,
  detail: true,
  status: true,
  requestedBy: true,
  requestedAt: true,
  decidedBy: true,
  decidedAt: true,
} satisfies Prisma.ApprovalSelect;

const roomRunSelect = {
  id: true,
  status: true,
  verdict: true,
  startedAt: true,
  finishedAt: true,
  rootCause: true,
  confidence: true,
  steps: true,
  tokens: true,
  costUsd: true,
  citations: true,
} satisfies Prisma.AgentRunSelect;

type RoomEventRow = Prisma.EventGetPayload<{ select: typeof roomEventSelect }>;
type RoomApprovalRow = Prisma.ApprovalGetPayload<{
  select: typeof roomApprovalSelect;
}>;
type RoomRunRow = Prisma.AgentRunGetPayload<{ select: typeof roomRunSelect }>;

function toRoomEvent(row: RoomEventRow): RoomEventView {
  return {
    id: row.id,
    at: row.at.toISOString(),
    actorType: row.actorType,
    actorName: row.actorName,
    kind: row.kind,
    text: row.text,
    citations: row.citations,
  };
}

function toRoomApproval(row: RoomApprovalRow): RoomApprovalView {
  return {
    id: row.id,
    action: row.action,
    detail: row.detail,
    status: row.status,
    requestedBy: row.requestedBy,
    requestedAt: row.requestedAt.toISOString(),
    decidedBy: row.decidedBy,
    decidedAt: row.decidedAt?.toISOString() ?? null,
  };
}

function toRoomRun(row: RoomRunRow): RoomRunView {
  return {
    id: row.id,
    status: row.status,
    verdict: row.verdict,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
    rootCause: row.rootCause,
    confidence: row.confidence,
    steps: row.steps,
    tokens: row.tokens,
    costUsd: row.costUsd,
    citations: row.citations,
  };
}

export async function getRoomData(id: string): Promise<RoomData | null> {
  await connection();

  const row = await readWithRetry(() =>
    getDb().incident.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        severity: true,
        status: true,
        startedAt: true,
        resolvedAt: true,
        owner: true,
        impact: true,
        summary: true,
        rootCause: true,
        confidence: true,
        services: { select: { service: { select: { name: true } } } },
        events: {
          orderBy: [{ at: "asc" }, { id: "asc" }],
          select: roomEventSelect,
        },
        approvals: {
          orderBy: { requestedAt: "desc" },
          take: 1,
          select: roomApprovalSelect,
        },
        runs: {
          orderBy: { startedAt: "desc" },
          take: 1,
          select: roomRunSelect,
        },
      },
    }),
  );

  if (!row) return null;

  const now = Date.now();
  const approval = row.approvals[0] ? toRoomApproval(row.approvals[0]) : null;
  const run = row.runs[0] ? toRoomRun(row.runs[0]) : null;

  return {
    now,
    incident: {
      id: row.id,
      title: row.title,
      severity: row.severity,
      status: row.status,
      startedAt: row.startedAt.toISOString(),
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      owner: row.owner,
      impact: row.impact,
      summary: row.summary,
      rootCause: row.rootCause,
      confidence: row.confidence,
      services: serviceNames(row),
    },
    events: row.events.map(toRoomEvent),
    approval,
    run,
  };
}

export async function incidentExists(id: string): Promise<boolean> {
  const count = await readWithRetry(() =>
    getDb().incident.count({ where: { id } }),
  );

  return count > 0;
}

export async function getRoomEventsAfter(
  incidentId: string,
  lastEventId: string | null,
): Promise<RoomEventView[]> {
  if (!lastEventId) return [];

  const db = getDb();
  const anchor = await readWithRetry(() =>
    db.event.findFirst({
      where: { id: lastEventId, incidentId },
      select: { at: true },
    }),
  );

  if (!anchor) return [];

  const rows = await readWithRetry(() =>
    db.event.findMany({
      where: { incidentId, at: { gt: anchor.at } },
      orderBy: [{ at: "asc" }, { id: "asc" }],
      take: 100,
      select: roomEventSelect,
    }),
  );

  return rows.map(toRoomEvent);
}

export async function addRoomNote({
  incidentId,
  text,
  author,
}: {
  incidentId: string;
  text: string;
  author: string;
}): Promise<RoomEventView | null> {
  const db = getDb();
  const incident = await db.incident.findUnique({
    where: { id: incidentId },
    select: { id: true },
  });

  if (!incident) return null;

  const row = await db.event.create({
    data: {
      id: `evt_${randomUUID()}`,
      incidentId,
      at: new Date(),
      actorType: "human",
      actorName: author,
      kind: "note",
      text,
      citations: [],
    },
    select: roomEventSelect,
  });

  return toRoomEvent(row);
}

export async function getLatestApproval(
  incidentId: string,
): Promise<RoomApprovalView | null> {
  const row = await readWithRetry(() =>
    getDb().approval.findFirst({
      where: { incidentId },
      orderBy: { requestedAt: "desc" },
      select: roomApprovalSelect,
    }),
  );

  return row ? toRoomApproval(row) : null;
}

export type ApprovalDecisionResult =
  | {
      kind: "ok";
      approval: RoomApprovalView;
      event: RoomEventView;
    }
  | { kind: "not_found" }
  | { kind: "no_pending" };

export async function decideRoomApproval({
  incidentId,
  decision,
  decidedBy,
}: {
  incidentId: string;
  decision: "approved" | "rejected";
  decidedBy: string;
}): Promise<ApprovalDecisionResult> {
  const db = getDb();
  const incident = await db.incident.findUnique({
    where: { id: incidentId },
    select: { id: true },
  });

  if (!incident) return { kind: "not_found" };

  return db.$transaction(async (tx) => {
    const current = await tx.approval.findFirst({
      where: { incidentId, status: "pending" },
      orderBy: { requestedAt: "desc" },
      select: roomApprovalSelect,
    });

    if (!current) return { kind: "no_pending" as const };

    const at = new Date();
    const updated = await tx.approval.updateMany({
      where: { id: current.id, status: "pending" },
      data: {
        status: decision,
        decidedBy,
        decidedAt: at,
      },
    });

    if (updated.count === 0) return { kind: "no_pending" as const };

    const eventRow = await tx.event.create({
      data: {
        id: `evt_${randomUUID()}`,
        incidentId,
        at,
        actorType: "human",
        actorName: decidedBy,
        kind: "decision",
        text: `${decision === "approved" ? "Approved" : "Rejected"} ${current.action}.`,
        citations: [],
      },
      select: roomEventSelect,
    });

    await tx.agentRun.updateMany({
      where: { incidentId, status: "waiting_approval" },
      data: { status: decision },
    });

    const approval = await tx.approval.findUnique({
      where: { id: current.id },
      select: roomApprovalSelect,
    });

    if (!approval) {
      throw new Error("Approval disappeared after the decision.");
    }

    return {
      kind: "ok" as const,
      approval: toRoomApproval(approval),
      event: toRoomEvent(eventRow),
    };
  });
}
