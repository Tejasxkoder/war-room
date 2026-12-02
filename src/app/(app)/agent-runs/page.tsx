import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Agent runs" };

export default function AgentRunsPage() {
  return (
    <SectionPlaceholder
      eyebrow="System"
      title="Agent runs"
      description="The full trace of every agent investigation: what it read, what it ruled out, and what it cost."
      build="Build 08"
      points={[
        "One row per agent run",
        "Deterministic tool steps with timings",
        "Citations for every claim",
        "Token and cost totals",
      ]}
    />
  );
}
