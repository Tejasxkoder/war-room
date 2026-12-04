import type { Prisma } from "@/generated/prisma/client";
import { connection } from "next/server";

import type { AgentRunDetail, AgentRunSummary } from "@/lib/agent-runs";
import { getDb } from "@/lib/db";
import { readWithRetry } from "@/lib/db-retry";

const runListSelect = {
  id: true,
  incidentId: true,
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
  incident: {
    select: {
      title: true,
      severity: true,
      status: true,
    },
  },
} satisfies Prisma.AgentRunSelect;

const runDetailSelect = {
  ...runListSelect,
  trace: {
    orderBy: { n: "asc" },
    select: {
      n: true,
      tool: true,
      summary: true,
      ms: true,
    },
  },
} satisfies Prisma.AgentRunSelect;

export type AgentRunsListResult = {
  runs: AgentRunSummary[];
  now: number;
};

export async function listAgentRuns(): Promise<AgentRunsListResult> {
  await connection();

  const rows = await readWithRetry(() =>
    getDb().agentRun.findMany({
      orderBy: { startedAt: "desc" },
      select: runListSelect,
    }),
  );

  return {
    runs: rows.map((row) => ({
      id: row.id,
      incidentId: row.incidentId,
      incidentTitle: row.incident.title,
      incidentSeverity: row.incident.severity,
      status: row.status,
      verdict: row.verdict,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
      rootCause: row.rootCause,
      confidence: row.confidence,
      steps: row.steps,
      tokens: row.tokens,
      costUsd: row.costUsd,
      citations: row.citations,
    })),
    now: Date.now(),
  };
}

export async function getAgentRunDetail(
  runId: string,
): Promise<AgentRunDetail | null> {
  await connection();

  const row = await readWithRetry(() =>
    getDb().agentRun.findUnique({
      where: { id: runId },
      select: runDetailSelect,
    }),
  );

  if (!row) return null;

  const { incident, trace, ...run } = row;

  return {
    ...run,
    incidentTitle: incident.title,
    incidentSeverity: incident.severity,
    incidentStatus: incident.status,
    trace,
  };
}
