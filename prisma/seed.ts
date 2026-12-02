import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { buildSeedData } from "./seed-data";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const data = buildSeedData();
  const demoPassword = process.env.DEMO_PASSWORD ?? "demo-room";
  const serviceIdByName = new Map(
    data.services.map((service) => [service.name, service.id]),
  );

  const incidentServices = data.incidents.flatMap((incident) =>
    incident.services.map((serviceName) => {
      const serviceId = serviceIdByName.get(serviceName);

      if (!serviceId) {
        throw new Error(`Unknown service in seed data: ${serviceName}`);
      }

      return { incidentId: incident.id, serviceId };
    }),
  );

  const incidentRows = data.incidents.map((incident) => ({
    id: incident.id,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    startedAt: incident.startedAt,
    resolvedAt: incident.resolvedAt,
    owner: incident.owner,
    impact: incident.impact,
    summary: incident.summary,
    rootCause: incident.rootCause,
    confidence: incident.confidence,
  }));

  const eventRows = data.events.map((event) => ({
    id: event.id,
    incidentId: event.incidentId,
    at: event.at,
    actorType: event.actor.type,
    actorName: event.actor.name,
    kind: event.kind,
    text: event.text,
    citations: event.citations,
  }));

  const runRows = data.agentRuns.map((run) => ({
    id: run.id,
    incidentId: run.incidentId,
    status: run.status,
    verdict: run.verdict,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    rootCause: run.rootCause,
    confidence: run.confidence,
    steps: run.steps,
    tokens: run.tokens,
    costUsd: run.costUsd,
    citations: run.citations,
  }));

  const stepRows = data.agentRuns.flatMap((run) =>
    run.trace.map((step) => ({ ...step, runId: run.id })),
  );

  const scenarioRows = data.benchmark.scenarios.map((scenario) => ({
    id: scenario.id,
    name: scenario.name,
    verdict: scenario.verdict,
    points: scenario.points,
    steps: scenario.steps,
    cost: scenario.cost,
    evidence: scenario.evidence,
    suiteId: data.benchmark.id,
  }));

  await prisma.$transaction(async (tx) => {
    await tx.agentStep.deleteMany();
    await tx.agentRun.deleteMany();
    await tx.approval.deleteMany();
    await tx.event.deleteMany();
    await tx.incidentService.deleteMany();
    await tx.incident.deleteMany();
    await tx.service.deleteMany();
    await tx.benchmarkScenario.deleteMany();
    await tx.benchmarkSuite.deleteMany();
    await tx.settings.deleteMany();
    await tx.user.deleteMany();

    await tx.user.create({
      data: { ...data.user, passwordHash: hashPassword(demoPassword) },
    });
    await tx.settings.create({ data: data.settings });
    await tx.service.createMany({ data: data.services });
    await tx.incident.createMany({ data: incidentRows });
    await tx.incidentService.createMany({ data: incidentServices });
    await tx.event.createMany({ data: eventRows });
    await tx.approval.createMany({ data: data.approvals });
    await tx.agentRun.createMany({ data: runRows });
    await tx.agentStep.createMany({ data: stepRows });
    await tx.benchmarkSuite.create({
      data: {
        id: data.benchmark.id,
        name: data.benchmark.name,
        ranAt: data.benchmark.ranAt,
      },
    });
    await tx.benchmarkScenario.createMany({ data: scenarioRows });
  });

  console.log(
    `Seeded ${data.incidents.length} incidents, ${data.services.length} services, ${data.events.length} events, ${data.agentRuns.length} agent runs, ${data.benchmark.scenarios.length} benchmark scenarios.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
