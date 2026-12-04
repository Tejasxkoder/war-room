import { describe, expect, it } from "vitest";

import {
  APP_NAV,
  NAV_SECTIONS,
  isNavActive,
  navItemsFor,
  navLabel,
} from "@/lib/app-nav";

describe("app navigation", () => {
  it("lists seven tabs across two sections", () => {
    expect(APP_NAV).toHaveLength(7);
    expect(NAV_SECTIONS).toEqual(["Workspace", "System"]);
    expect(navItemsFor("Workspace")).toHaveLength(3);
    expect(navItemsFor("System")).toHaveLength(4);
    expect(new Set(APP_NAV.map((item) => item.href)).size).toBe(7);
    expect(APP_NAV.every((item) => item.href.startsWith("/"))).toBe(true);
  });

  it("keeps the incident list and the live room independent", () => {
    const incidents = APP_NAV.find((item) => item.href === "/incidents");
    const liveRoom = APP_NAV.find((item) => item.href === "/incidents/inc_441");

    expect(incidents && isNavActive(incidents, "/incidents")).toBe(true);
    expect(incidents && isNavActive(incidents, "/incidents/inc_441")).toBe(
      false,
    );
    expect(liveRoom && isNavActive(liveRoom, "/incidents/inc_441")).toBe(true);
    expect(liveRoom && isNavActive(liveRoom, "/incidents/inc_442")).toBe(true);
    expect(liveRoom && isNavActive(liveRoom, "/incidents")).toBe(false);
  });

  it("matches exact tabs only on their own path", () => {
    for (const item of APP_NAV.filter((entry) => entry.exact)) {
      expect(isNavActive(item, item.href)).toBe(true);
      expect(isNavActive(item, `${item.href}/extra`)).toBe(false);
    }
  });

  it("keeps the agent runs tab active on a run detail page", () => {
    const agentRuns = APP_NAV.find((item) => item.href === "/agent-runs");

    expect(agentRuns && isNavActive(agentRuns, "/agent-runs")).toBe(true);
    expect(agentRuns && isNavActive(agentRuns, "/agent-runs/run_1")).toBe(true);
  });

  it("labels the current route for the breadcrumb", () => {
    expect(navLabel("/overview")).toBe("Overview");
    expect(navLabel("/incidents")).toBe("Incidents");
    expect(navLabel("/incidents/inc_441")).toBe("Live room");
    expect(navLabel("/incidents/inc_999")).toBe("Live room");
    expect(navLabel("/services")).toBe("Services");
    expect(navLabel("/agent-runs")).toBe("Agent runs");
    expect(navLabel("/agent-runs/run_1")).toBe("Agent runs");
    expect(navLabel("/benchmarks")).toBe("Benchmarks");
    expect(navLabel("/settings")).toBe("Settings");
    expect(navLabel("/")).toBe("Workspace");
  });
});
