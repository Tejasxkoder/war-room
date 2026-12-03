import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  publishRoomEvent,
  resetRoomHubForTests,
  roomListenerCount,
  subscribeRoomEvents,
} from "@/lib/room-bus";
import type { RoomEventView } from "@/lib/room";

const event = (id = "evt_1"): RoomEventView => ({
  id,
  at: "2026-12-03T10:00:00.000Z",
  actorType: "human",
  actorName: "Tejas Kumar",
  kind: "note",
  text: "Checking the pool.",
  citations: [],
});

beforeEach(() => {
  resetRoomHubForTests();
});

describe("room event bus", () => {
  it("delivers an event to every listener in the room", () => {
    const first = vi.fn();
    const second = vi.fn();

    subscribeRoomEvents("inc_441", first);
    subscribeRoomEvents("inc_441", second);

    expect(publishRoomEvent("inc_441", event())).toBe(2);
    expect(first).toHaveBeenCalledWith(
      expect.objectContaining({ id: "evt_1" }),
    );
    expect(second).toHaveBeenCalledWith(
      expect.objectContaining({ id: "evt_1" }),
    );
  });

  it("stops delivery after unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeRoomEvents("inc_441", listener);

    unsubscribe();

    expect(roomListenerCount("inc_441")).toBe(0);
    expect(publishRoomEvent("inc_441", event())).toBe(0);
    expect(listener).not.toHaveBeenCalled();
  });

  it("keeps rooms isolated", () => {
    const otherRoom = vi.fn();
    subscribeRoomEvents("inc_442", otherRoom);

    expect(publishRoomEvent("inc_441", event())).toBe(0);
    expect(otherRoom).not.toHaveBeenCalled();
  });

  it("does not let one broken listener block the rest", () => {
    const broken = vi.fn(() => {
      throw new Error("stream closed");
    });
    const healthy = vi.fn();

    subscribeRoomEvents("inc_441", broken);
    subscribeRoomEvents("inc_441", healthy);

    expect(publishRoomEvent("inc_441", event())).toBe(1);
    expect(healthy).toHaveBeenCalledOnce();
  });

  it("removes the channel once the last listener leaves", () => {
    const first = subscribeRoomEvents("inc_441", vi.fn());
    const second = subscribeRoomEvents("inc_441", vi.fn());

    expect(roomListenerCount("inc_441")).toBe(2);
    first();
    expect(roomListenerCount("inc_441")).toBe(1);
    second();
    expect(roomListenerCount("inc_441")).toBe(0);
  });
});
