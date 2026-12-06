import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ApiTable } from "@/components/docs/api-table";
import { RunSteps } from "@/components/docs/run-steps";
import {
  DOCS_ENV,
  DOCS_ISSUES,
  DOCS_LIMITATIONS,
  DOCS_LIMITS,
  DOCS_META,
  DOCS_POSTMAN,
  DOCS_ROUTES,
  DOCS_SECTIONS,
  DOCS_STEPS,
} from "@/lib/docs";

function prose(value: string): string {
  return value.replace(/`[^`]*`/g, "");
}

describe("docs content", () => {
  it("documents every real API route once", () => {
    const keys = DOCS_ROUTES.map((route) => `${route.method} ${route.path}`);

    expect(DOCS_ROUTES).toHaveLength(9);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual([
      "GET /api/health",
      "POST /api/auth/otp/request",
      "POST /api/auth/otp/verify",
      "GET /api/session",
      "POST /api/auth/logout",
      "GET /api/incidents/:id/approval",
      "POST /api/incidents/:id/approval",
      "POST /api/incidents/:id/events",
      "GET /api/incidents/:id/events/stream",
    ]);
  });

  it("keeps the public and session split honest", () => {
    expect(DOCS_ROUTES.filter((route) => route.auth === "Public")).toHaveLength(
      5,
    );
    expect(
      DOCS_ROUTES.filter((route) => route.auth === "Session"),
    ).toHaveLength(4);
  });

  it("keeps section targets unique and ordered", () => {
    const ids = DOCS_SECTIONS.map((section) => section.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      "quick-start",
      "configuration",
      "routes",
      "limits",
      "troubleshooting",
      "postman",
      "not-in-preview",
    ]);
  });

  it("covers the run steps and environment keys", () => {
    expect(DOCS_STEPS).toHaveLength(5);
    expect(
      DOCS_STEPS.flatMap((step) => step.command ?? []).join(" "),
    ).toContain("pnpm db:seed");
    expect(DOCS_ENV.map((item) => item.name)).toEqual([
      "DATABASE_URL",
      "REDIS_URL",
      "AUTH_SECRET",
      "DEMO_PASSWORD",
      "OTP_TTL_SECONDS",
      "DEMO_OTP",
      "RESEND_API_KEY",
      "EMAIL_FROM",
    ]);
  });

  it("marks the preview gaps", () => {
    expect(DOCS_LIMITS).toHaveLength(7);
    expect(
      DOCS_LIMITS.some(
        (limit) => limit.key === "rate" && limit.tone === "warning",
      ),
    ).toBe(true);
    expect(DOCS_LIMITATIONS).toHaveLength(7);
    expect(DOCS_ISSUES).toHaveLength(7);
    expect(DOCS_POSTMAN.steps).toHaveLength(4);
  });

  it("keeps the prose free of hyphens", () => {
    const copy = [
      DOCS_META.eyebrow,
      DOCS_META.title,
      DOCS_META.description,
      ...DOCS_META.badges,
      DOCS_META.notice,
      ...DOCS_SECTIONS.map((section) => section.label),
      ...DOCS_STEPS.flatMap((step) => [step.title, prose(step.body)]),
      ...DOCS_ENV.flatMap((item) => [
        item.name,
        item.required,
        prose(item.body),
      ]),
      ...DOCS_ROUTES.flatMap((route) => [
        route.method,
        prose(route.summary),
        prose(route.returns),
      ]),
      ...DOCS_LIMITS.flatMap((limit) => [limit.title, prose(limit.body)]),
      ...DOCS_ISSUES.flatMap((item) => [item.title, prose(item.body)]),
      DOCS_POSTMAN.title,
      prose(DOCS_POSTMAN.body),
      ...DOCS_POSTMAN.steps.map(prose),
      ...DOCS_LIMITATIONS.map(prose),
    ]
      .join(" ")
      .toLowerCase();

    expect(copy).not.toContain("-");
  });
});

describe("docs rendering", () => {
  it("renders the API table and the mobile cards", () => {
    const html = renderToStaticMarkup(<ApiTable routes={DOCS_ROUTES} />);

    expect(html).toContain("War Room API routes");
    expect(html).toContain("/api/incidents/:id/events/stream");
    expect(html).toContain("text/event-stream");
    expect(html).toContain("hidden xl:block");
    expect(html).toContain("xl:hidden");
  });

  it("renders every run step and command", () => {
    const html = renderToStaticMarkup(<RunSteps steps={DOCS_STEPS} />);

    expect(html).toContain("05");
    expect(html).toContain("docker compose up -d");
    expect(html).toContain("pnpm db:seed");
  });
});
