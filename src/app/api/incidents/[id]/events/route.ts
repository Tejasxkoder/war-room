import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/server";
import { parseRoomNote } from "@/lib/room";
import { publishRoomEvent } from "@/lib/room-bus";
import { addRoomNote } from "@/lib/room-data";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sign in to post a note." },
      { status: 401 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const input =
    typeof body === "object" && body !== null && "text" in body
      ? body.text
      : null;
  const parsed = parseRoomNote(input);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 422 });
  }

  const { id } = await params;

  try {
    const event = await addRoomNote({
      incidentId: id,
      text: parsed.text,
      author: session.name || session.email,
    });

    if (!event) {
      return NextResponse.json(
        { error: "Incident not found." },
        { status: 404 },
      );
    }

    publishRoomEvent(id, event);

    return NextResponse.json({ ok: true, event }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }
}
