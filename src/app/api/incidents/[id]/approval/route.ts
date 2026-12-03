import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/server";
import { parseApprovalDecision } from "@/lib/room";
import { publishRoomEvent } from "@/lib/room-bus";
import { decideRoomApproval, getLatestApproval } from "@/lib/room-data";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sign in to view approvals." },
      { status: 401 },
    );
  }

  const { id } = await params;

  try {
    const approval = await getLatestApproval(id);
    return NextResponse.json({ ok: true, approval });
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sign in to decide an approval." },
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
    typeof body === "object" && body !== null && "decision" in body
      ? body.decision
      : null;
  const decision = parseApprovalDecision(input);

  if (!decision) {
    return NextResponse.json(
      { error: "Choose approved or rejected." },
      { status: 422 },
    );
  }

  const { id } = await params;

  try {
    const result = await decideRoomApproval({
      incidentId: id,
      decision,
      decidedBy: session.name || session.email,
    });

    if (result.kind === "not_found") {
      return NextResponse.json(
        { error: "Incident not found." },
        { status: 404 },
      );
    }

    if (result.kind === "no_pending") {
      return NextResponse.json(
        { error: "This approval was already decided." },
        { status: 409 },
      );
    }

    publishRoomEvent(id, result.event);

    return NextResponse.json({
      ok: true,
      approval: result.approval,
      event: result.event,
    });
  } catch {
    return NextResponse.json(
      { error: "The database is unavailable." },
      { status: 503 },
    );
  }
}
