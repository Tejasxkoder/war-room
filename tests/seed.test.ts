import { describe, expect, it } from "vitest";
import { buildSeedData } from "../prisma/seed-data";

const data = buildSeedData(new Date("2026-01-01T00:00:00.000Z").getTime());

describe("seed data", () => {
  it("has one open incident and three resolved incidents", () => {
    expect(data.incidents).toHaveLength(4);
    expect(
      data.incidents.filter((incident) => incident.status === "open"),
    ).toHaveLength(1);
  });

  it("links every incident service to a service record", () => {
    const names = new Set(data.services.map((service) => service.name));

    for (const incident of data.incidents) {
      for (const service of incident.services) {
        expect(names.has(service)).toBe(true);
      }
    }
  });

  it("links every event, approval, and run to an incident", () => {
    const ids = new Set(data.incidents.map((incident) => incident.id));

    expect(data.events.every((event) => ids.has(event.incidentId))).toBe(true);
    expect(
      data.approvals.every((approval) => ids.has(approval.incidentId)),
    ).toBe(true);
    expect(data.agentRuns.every((run) => ids.has(run.incidentId))).toBe(true);
  });

  it("keeps the benchmark totals from the demo", () => {
    const scenarios = data.benchmark.scenarios;
    const correct = scenarios.filter(
      (scenario) => scenario.verdict === "correct",
    ).length;
    const partial = scenarios.filter(
      (scenario) => scenario.verdict === "partial",
    ).length;
    const wrong = scenarios.filter(
      (scenario) => scenario.verdict === "wrong",
    ).length;
    const cost =
      scenarios.reduce((sum, scenario) => sum + scenario.cost, 0) /
      scenarios.length;

    expect(scenarios).toHaveLength(12);
    expect(correct).toBe(9);
    expect(partial).toBe(2);
    expect(wrong).toBe(1);
    expect(correct / scenarios.length).toBe(0.75);
    expect(Number(cost.toFixed(4))).toBe(0.0556);
  });
});
