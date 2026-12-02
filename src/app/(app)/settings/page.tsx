import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <SectionPlaceholder
      eyebrow="System"
      title="Settings"
      description="Workspace rules: retention, approvals, the model in use, and where alerts land."
      build="Build 09"
      points={[
        "Organisation and timezone",
        "Retention and audit window",
        "Approval threshold",
        "Slack channel and read only tools",
      ]}
    />
  );
}
