import type { Metadata } from "next";

import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export const metadata: Metadata = { title: "Live room" };
export const instant = false;

export default async function LiveRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <SectionPlaceholder
      eyebrow="Workspace"
      title="Live room"
      description="One incident, one shared timeline. Humans and the agent work in the same place."
      build="Build 07"
      points={[
        "Timeline with notes and system events",
        "Agent steps with citations",
        "Live updates over server sent events",
        "A human approval before remediation",
      ]}
      note={`Route /incidents/${id} is reserved for the incident room. The timeline lands in Build 07.`}
    />
  );
}
