import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/server";
import type { RoomEventView } from "@/lib/room";
import { subscribeRoomEvents } from "@/lib/room-bus";
import { getRoomEventsAfter, incidentExists } from "@/lib/room-data";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

function frame(event: RoomEventView): string {
  const id = event.id.replace(/[\r\n]/g, "");
  return `id: ${id}\nevent: room\ndata: ${JSON.stringify(event)}\n\n`;
}

export async function GET(request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sign in to follow this room." },
      { status: 401 },
    );
  }

  const { id } = await params;
  const lastEventId =
    request.headers.get("last-event-id") ??
    new URL(request.url).searchParams.get("since");

  let backlog: RoomEventView[];

  try {
    if (!(await incidentExists(id))) {
      return NextResponse.json(
        { error: "Incident not found." },
        { status: 404 },
      );
    }

    backlog = await getRoomEventsAfter(id, lastEventId);
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const send = (chunk: string) => {
        if (closed) return;

        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      const unsubscribe = subscribeRoomEvents(id, (event) => {
        send(frame(event));
      });
      const heartbeat = setInterval(() => send(": ping\n\n"), 15_000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
        request.signal.removeEventListener("abort", cleanup);

        try {
          controller.close();
        } catch {
          // The client may have already closed the stream.
        }
      };

      request.signal.addEventListener("abort", cleanup, { once: true });

      if (request.signal.aborted) {
        cleanup();
        return;
      }

      send("retry: 3000\n\n");
      send(": connected\n\n");

      for (const event of backlog) {
        send(frame(event));
      }
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "private, no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
