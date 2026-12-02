import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <SectionPlaceholder
      eyebrow="Workspace"
      title="Overview"
      description="The room at a glance: what is on fire, who is on call, and what the agent is doing."
      build="Build 06"
      points={[
        "Headline incident summary",
        "Four numbers that matter",
        "Recent activity across the workspace",
        "The current on call rotation",
      ]}
    />
  );
}
