import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RoomEventView } from "@/lib/room";
import { publishRoomEvent, resetRoomHubForTests } from "@/lib/room-bus";

const { getSession, incidentExists, getRoomEventsAfter } = vi.hoisted(() => ({
  getSession: vi.fn(),
  incidentExists: vi.fn(),
  getRoomEventsAfter: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({ getSession }));
vi.mock("@/lib/room-data", () => ({ incidentExists, getRoomEventsAfter }));

import { GET as streamRoom } from "@/app/api/incidents/[id]/events/stream/route";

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

const context = (id = "inc_441") => ({
  params: Promise.resolve({ id }),
});

function request(path = "/api/incidents/inc_441/events/stream"): Request {
  return new Request(`http://localhost${path}`);
}

async function readChunk(
  reader: ReadableStreamDefaultReader<Uint8Array>,
): Promise<string> {
  const result = await reader.read();
  return result.done ? "" : new TextDecoder().decode(result.value);
}

async function readUntil(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  needle: string,
): Promise<string> {
  let text = "";

  for (let attempt = 0; attempt < 8; attempt += 1) {
    text += await readChunk(reader);
    if (text.includes(needle)) return text;
  }

  return text;
}

beforeEach(() => {
  vi.clearAllMocks();
  resetRoomHubForTests();
  getSession.mockResolvedValue(session);
  incidentExists.mockResolvedValue(true);
  getRoomEventsAfter.mockResolvedValue([]);
});

describe("GET /api/incidents/[id]/events/stream", () => {
  it("requires a session", async () => {
    getSession.mockResolvedValue(null);

    const response = await streamRoom(request(), context());

    expect(response.status).toBe(401);
  });

  it("returns 404 for an unknown incident", async () => {
    incidentExists.mockResolvedValue(false);

    const response = await streamRoom(request(), context("inc_999"));

    expect(response.status).toBe(404);
  });

  it("returns 503 when the replay query fails", async () => {
    getRoomEventsAfter.mockRejectedValue(new Error("database down"));

    const response = await streamRoom(request(), context());

    expect(response.status).toBe(503);
  });

  it("streams SSE headers and the replay backlog", async () => {
    getRoomEventsAfter.mockResolvedValue([event]);

    const response = await streamRoom(
      request("/api/incidents/inc_441/events/stream?since=evt_0"),
      context(),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/event-stream; charset=utf-8",
    );
    expect(response.headers.get("cache-control")).toContain("no-cache");
    expect(getRoomEventsAfter).toHaveBeenCalledWith("inc_441", "evt_0");

    const reader = response.body?.getReader();
    expect(reader).toBeDefined();

    const chunk = await readUntil(reader!, "id: evt_1");
    expect(chunk).toContain("retry: 3000");
    expect(chunk).toContain("id: evt_1");
    expect(chunk).toContain("event: room");
    expect(chunk).toContain(JSON.stringify(event));

    await reader!.cancel();
  });

  it("prefers the Last-Event-ID header over the since query", async () => {
    const response = await streamRoom(
      new Request(
        "http://localhost/api/incidents/inc_441/events/stream?since=evt_old",
        { headers: { "Last-Event-ID": "evt_new" } },
      ),
      context(),
    );

    expect(response.status).toBe(200);
    expect(getRoomEventsAfter).toHaveBeenCalledWith("inc_441", "evt_new");
    await response.body?.cancel();
  });

  it("pushes live events to subscribed rooms", async () => {
    const response = await streamRoom(request(), context());
    const reader = response.body?.getReader();
    expect(reader).toBeDefined();

    await readUntil(reader!, ": connected");

    const live = {
      ...event,
      id: "evt_2",
      text: "Pool wait is dropping.",
    };
    publishRoomEvent("inc_441", live);

    const chunk = await readUntil(reader!, "id: evt_2");
    expect(chunk).toContain("id: evt_2");
    expect(chunk).toContain("Pool wait is dropping.");

    await reader!.cancel();
  });
});
