import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Benchmarks" };

export default function BenchmarksPage() {
  return (
    <SectionPlaceholder
      eyebrow="System"
      title="Benchmarks"
      description="A fixed set of incidents with known answers, so the agent can be measured instead of trusted."
      build="Build 09"
      points={[
        "Twelve seeded scenarios",
        "Accuracy and time to diagnosis",
        "Cost per incident",
        "Pass and fail per scenario",
      ]}
    />
  );
}
