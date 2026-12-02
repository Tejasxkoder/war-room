import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <SectionPlaceholder
      eyebrow="System"
      title="Services"
      description="The services behind the incidents, with health, latency, and ownership in one table."
      build="Build 08"
      points={[
        "Health and status per service",
        "p99 latency and error rate",
        "Request volume and connections",
        "The owner to call first",
      ]}
    />
  );
}
