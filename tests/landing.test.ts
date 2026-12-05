import { describe, expect, it } from "vitest";

import { buildSeedData } from "../prisma/seed-data";
import {
  LANDING_BENCHMARK,
  LANDING_BENEFITS,
  LANDING_FAQ,
  LANDING_FINAL_CTA,
  LANDING_FOOTER_LINKS,
  LANDING_FOOTER_NOTE,
  LANDING_HERO,
  LANDING_NAV,
  LANDING_PREVIEW,
  LANDING_SECTION_IDS,
  LANDING_STEPS,
  LANDING_STORY,
  LANDING_TAGLINE,
  LANDING_TAGLINE_NOTE,
} from "@/lib/landing";

const seed = buildSeedData(0);

describe("landing proof", () => {
  it("uses the seeded benchmark numbers", () => {
    const scenarios = seed.benchmark.scenarios;
    const correct = scenarios.filter((item) => item.verdict === "correct");
    const partial = scenarios.filter((item) => item.verdict === "partial");
    const wrong = scenarios.filter((item) => item.verdict === "wrong");

    expect(LANDING_BENCHMARK.exactAccuracy).toBe("75%");
    expect(LANDING_BENCHMARK.weightedScore).toBe("79.2%");
    expect(LANDING_BENCHMARK.costPerIncident).toBe("$0.0556");
    expect(LANDING_BENCHMARK.evidence).toBe("10/12");
    expect(LANDING_BENCHMARK.total).toBe(12);
    expect(LANDING_BENCHMARK.correct).toBe(correct.length);
    expect(LANDING_BENCHMARK.partial).toBe(partial.length);
    expect(LANDING_BENCHMARK.wrong).toBe(wrong.length);
    expect(LANDING_BENCHMARK.rows.map((row) => row.id)).toEqual([
      "001",
      "005",
      "007",
    ]);
    expect(LANDING_BENCHMARK.rows.map((row) => row.verdict)).toEqual([
      "correct",
      "partial",
      "wrong",
    ]);
    expect(LANDING_BENCHMARK.rows[2].points).toBe("\u22120.5");
  });

  it("uses the seeded incident and run", () => {
    expect(LANDING_PREVIEW.incidentId).toBe("inc_441");
    expect(LANDING_PREVIEW.title).toBe("payments returning 5xx");
    expect(LANDING_PREVIEW.confidence).toBe("82%");
    expect(LANDING_PREVIEW.steps).toBe(4);
    expect(LANDING_PREVIEW.tokens).toBe("18.4k");
    expect(LANDING_PREVIEW.cost).toBe("$0.0412");
    expect(LANDING_PREVIEW.approvalAction).toBe("Rollback deploy#441");
    expect(LANDING_PREVIEW.citations).toContain("deploy#441");
  });
});

describe("landing structure", () => {
  it("keeps the nav anchors unique and attached to real sections", () => {
    const hrefs = LANDING_NAV.map((item) => item.href);

    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toEqual(LANDING_SECTION_IDS.map((id) => `#${id}`));
  });

  it("keeps FAQ questions unique and answers substantive", () => {
    expect(LANDING_FAQ.length).toBeGreaterThanOrEqual(6);
    expect(new Set(LANDING_FAQ.map((item) => item.question)).size).toBe(
      LANDING_FAQ.length,
    );
    expect(LANDING_FAQ.every((item) => item.answer.length > 20)).toBe(true);
  });

  it("has one proposition and a tagline with two beats", () => {
    expect(LANDING_HERO.headlineLines).toHaveLength(3);
    expect(LANDING_TAGLINE.split(".").filter(Boolean)).toHaveLength(2);
    expect(LANDING_TAGLINE.split(/\s+/).length).toBeGreaterThanOrEqual(8);
    expect(LANDING_TAGLINE_NOTE.length).toBeGreaterThan(20);
    expect(LANDING_FINAL_CTA.primaryCta).toBe(LANDING_HERO.primaryCta);
  });
});

describe("landing copy", () => {
  it("keeps sentences free of hyphens", () => {
    const copy = [
      LANDING_HERO.eyebrow,
      ...LANDING_HERO.headlineLines,
      LANDING_HERO.headline,
      LANDING_HERO.subheadline,
      LANDING_HERO.primaryCta,
      LANDING_HERO.proof,
      LANDING_HERO.note,
      LANDING_TAGLINE,
      LANDING_TAGLINE_NOTE,
      LANDING_STORY.eyebrow,
      LANDING_STORY.title,
      LANDING_STORY.body,
      LANDING_STORY.beforeTitle,
      ...LANDING_STORY.before,
      LANDING_STORY.afterTitle,
      ...LANDING_STORY.after,
      ...LANDING_BENEFITS.flatMap((item) => [
        item.number,
        item.title,
        item.body,
      ]),
      ...LANDING_STEPS.flatMap((item) => [item.number, item.title, item.body]),
      LANDING_BENCHMARK.eyebrow,
      LANDING_BENCHMARK.title,
      LANDING_BENCHMARK.body,
      LANDING_BENCHMARK.note,
      LANDING_BENCHMARK.cta,
      ...LANDING_BENCHMARK.rows.flatMap((row) => [
        row.id,
        row.name,
        row.verdict,
        row.points,
        row.cost,
      ]),
      LANDING_PREVIEW.incidentId,
      LANDING_PREVIEW.title,
      LANDING_PREVIEW.severity,
      LANDING_PREVIEW.services,
      LANDING_PREVIEW.owner,
      LANDING_PREVIEW.summary,
      LANDING_PREVIEW.alert,
      LANDING_PREVIEW.note,
      LANDING_PREVIEW.deploy,
      LANDING_PREVIEW.hypothesis,
      ...LANDING_PREVIEW.citations,
      LANDING_PREVIEW.source,
      LANDING_PREVIEW.confidence,
      LANDING_PREVIEW.tokens,
      LANDING_PREVIEW.cost,
      LANDING_PREVIEW.rootCause,
      LANDING_PREVIEW.approvalAction,
      LANDING_PREVIEW.approvalDetail,
      LANDING_PREVIEW.approvalState,
      ...LANDING_FAQ.flatMap((item) => [item.question, item.answer]),
      LANDING_FINAL_CTA.eyebrow,
      LANDING_FINAL_CTA.title,
      LANDING_FINAL_CTA.body,
      LANDING_FINAL_CTA.primaryCta,
      LANDING_FINAL_CTA.secondaryCta,
      LANDING_FOOTER_NOTE,
      ...LANDING_NAV.map((item) => item.label),
      ...LANDING_FOOTER_LINKS.map((item) => item.label),
    ].join(" ");

    expect(copy).not.toContain("-");
  });

  it("avoids generic launch copy", () => {
    const copy = [
      LANDING_HERO.headline,
      LANDING_HERO.subheadline,
      LANDING_TAGLINE,
      LANDING_STORY.body,
      ...LANDING_BENEFITS.map((item) => item.body),
      ...LANDING_FAQ.map((item) => item.answer),
    ]
      .join(" ")
      .toLowerCase();

    expect(copy).not.toMatch(
      /revolutionary|seamless|game changing|supercharge|unlock/,
    );
  });
});
