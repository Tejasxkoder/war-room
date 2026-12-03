import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RoomHeader } from "@/components/room/room-header";
import { RoomWorkspace } from "@/components/room/room-workspace";
import { getRoomData } from "@/lib/room-data";

export const metadata: Metadata = { title: "Live room" };
export const instant = false;

export default async function LiveRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getRoomData(id);

  if (!data) notFound();

  return (
    <div className="space-y-6">
      <RoomHeader incident={data.incident} now={data.now} />
      <RoomWorkspace
        incidentId={data.incident.id}
        initialEvents={data.events}
        initialApproval={data.approval}
        initialRun={data.run}
        initialNow={data.now}
      />
    </div>
  );
}
