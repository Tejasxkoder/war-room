import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ApprovalDecisionResult } from "@/lib/room-data";
import type { RoomApprovalView, RoomEventView } from "@/lib/room";

const {
  getSession,
  addRoomNote,
  decideRoomApproval,
  getLatestApprovalMock,
  publishRoomEvent,
} = vi.hoisted(() => ({
  getSession: vi.fn(),
  addRoomNote: vi.fn(),
  decideRoomApproval: vi.fn(),
  getLatestApprovalMock: vi.fn(),
  publishRoomEvent: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({ getSession }));
vi.mock("@/lib/room-data", () => ({
  addRoomNote,
  decideRoomApproval,
  getLatestApproval: getLatestApprovalMock,
}));
vi.mock("@/lib/room-bus", () => ({ publishRoomEvent }));

import { POST as postNote } from "@/app/api/incidents/[id]/events/route";
import {
  GET as getApproval,
  POST as postDecision,
} from "@/app/api/incidents/[id]/approval/route";

const session = {
  sub: "usr_1",
  name: "Tejas Kumar",
  email: "tejas@northwind.dev",
  role: "On call",
  org: "Northwind Labs",
  initials: "TK",
};

const event: RoomEventView = {
  id: "evt_1",
  at: "2026-12-03T10:00:00.000Z",
  actorType: "human",
  actorName: "Tejas Kumar",
  kind: "note",
  text: "Checking the pool.",
  citations: [],
};

const approval: RoomApprovalView = {
  id: "apr_1",
  action: "Rollback deploy#441",
  detail: "Restore the previous payments build.",
  status: "pending",
  requestedBy: "War Room agent",
  requestedAt: "2026-12-03T09:58:00.000Z",
  decidedBy: null,
  decidedAt: null,
};

const context = (id = "inc_441") => ({
  params: Promise.resolve({ id }),
});

function jsonRequest(path: string, body: unknown): Request {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue(session);
  publishRoomEvent.mockReturnValue(1);
});

describe("POST /api/incidents/[id]/events", () => {
  it("requires a session", async () => {
    getSession.mockResolvedValue(null);

    const response = await postNote(
      jsonRequest("/api/incidents/inc_441/events", { text: "Checking." }),
      context(),
    );

    expect(response.status).toBe(401);
    expect(addRoomNote).not.toHaveBeenCalled();
  });

  it("rejects an invalid JSON body", async () => {
    const response = await postNote(
      new Request("http://localhost/api/incidents/inc_441/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      }),
      context(),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Send a valid JSON body.",
    });
  });

  it("rejects a blank note", async () => {
    const response = await postNote(
      jsonRequest("/api/incidents/inc_441/events", { text: "   " }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: "Write a note before posting.",
    });
  });

  it("returns 404 when the incident is missing", async () => {
    addRoomNote.mockResolvedValue(null);

    const response = await postNote(
      jsonRequest("/api/incidents/inc_999/events", { text: "Checking." }),
      context("inc_999"),
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Incident not found." });
  });

  it("creates the note and publishes it to the room", async () => {
    addRoomNote.mockResolvedValue(event);

    const response = await postNote(
      jsonRequest("/api/incidents/inc_441/events", {
        text: "  Checking the pool.  ",
      }),
      context(),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, event });
    expect(addRoomNote).toHaveBeenCalledWith({
      incidentId: "inc_441",
      text: "Checking the pool.",
      author: "Tejas Kumar",
    });
    expect(publishRoomEvent).toHaveBeenCalledWith("inc_441", event);
  });

  it("returns 503 when the write fails", async () => {
    addRoomNote.mockRejectedValue(new Error("database down"));

    const response = await postNote(
      jsonRequest("/api/incidents/inc_441/events", { text: "Checking." }),
      context(),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "The database is unavailable.",
    });
    expect(publishRoomEvent).not.toHaveBeenCalled();
  });
});

describe("GET /api/incidents/[id]/approval", () => {
  it("requires a session", async () => {
    getSession.mockResolvedValue(null);

    const response = await getApproval(
      new Request("http://localhost/api/incidents/inc_441/approval"),
      context(),
    );

    expect(response.status).toBe(401);
  });

  it("returns the latest approval", async () => {
    getLatestApprovalMock.mockResolvedValue(approval);

    const response = await getApproval(
      new Request("http://localhost/api/incidents/inc_441/approval"),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, approval });
    expect(getLatestApprovalMock).toHaveBeenCalledWith("inc_441");
  });

  it("returns 503 when the read fails", async () => {
    getLatestApprovalMock.mockRejectedValue(new Error("database down"));

    const response = await getApproval(
      new Request("http://localhost/api/incidents/inc_441/approval"),
      context(),
    );

    expect(response.status).toBe(503);
  });
});

describe("POST /api/incidents/[id]/approval", () => {
  it("requires a session", async () => {
    getSession.mockResolvedValue(null);

    const response = await postDecision(
      jsonRequest("/api/incidents/inc_441/approval", {
        decision: "approved",
      }),
      context(),
    );

    expect(response.status).toBe(401);
    expect(decideRoomApproval).not.toHaveBeenCalled();
  });

  it("rejects an unknown decision", async () => {
    const response = await postDecision(
      jsonRequest("/api/incidents/inc_441/approval", {
        decision: "approve",
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: "Choose approved or rejected.",
    });
  });

  it("returns 404 when the incident is missing", async () => {
    const result: ApprovalDecisionResult = { kind: "not_found" };
    decideRoomApproval.mockResolvedValue(result);

    const response = await postDecision(
      jsonRequest("/api/incidents/inc_999/approval", {
        decision: "approved",
      }),
      context("inc_999"),
    );

    expect(response.status).toBe(404);
  });

  it("returns 409 when nothing is pending", async () => {
    const result: ApprovalDecisionResult = { kind: "no_pending" };
    decideRoomApproval.mockResolvedValue(result);

    const response = await postDecision(
      jsonRequest("/api/incidents/inc_441/approval", {
        decision: "approved",
      }),
      context(),
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "This approval was already decided.",
    });
  });

  it("records the decision and publishes the event", async () => {
    const result: ApprovalDecisionResult = {
      kind: "ok",
      approval: {
        ...approval,
        status: "approved",
        decidedBy: "Tejas Kumar",
        decidedAt: "2026-12-03T10:01:00.000Z",
      },
      event: {
        ...event,
        kind: "decision",
        text: "Approved Rollback deploy#441.",
      },
    };
    decideRoomApproval.mockResolvedValue(result);

    const response = await postDecision(
      jsonRequest("/api/incidents/inc_441/approval", {
        decision: "approved",
      }),
      context(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      approval: result.approval,
      event: result.event,
    });
    expect(decideRoomApproval).toHaveBeenCalledWith({
      incidentId: "inc_441",
      decision: "approved",
      decidedBy: "Tejas Kumar",
    });
    expect(publishRoomEvent).toHaveBeenCalledWith("inc_441", result.event);
  });

  it("returns 503 when the decision fails", async () => {
    decideRoomApproval.mockRejectedValue(new Error("database down"));

    const response = await postDecision(
      jsonRequest("/api/incidents/inc_441/approval", {
        decision: "rejected",
      }),
      context(),
    );

    expect(response.status).toBe(503);
    expect(publishRoomEvent).not.toHaveBeenCalled();
  });
});
