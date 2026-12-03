import type { RoomEventView } from "@/lib/room";

type RoomListener = (event: RoomEventView) => void;

type RoomHub = {
  channels: Map<string, Set<RoomListener>>;
};

const globalForRoom = globalThis as unknown as {
  __warRoomHub?: RoomHub;
};

function hub(): RoomHub {
  globalForRoom.__warRoomHub ??= { channels: new Map() };
  return globalForRoom.__warRoomHub;
}

export function subscribeRoomEvents(
  incidentId: string,
  listener: RoomListener,
): () => void {
  const channels = hub().channels;
  const listeners = channels.get(incidentId) ?? new Set<RoomListener>();

  listeners.add(listener);
  channels.set(incidentId, listeners);

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      channels.delete(incidentId);
    }
  };
}

export function publishRoomEvent(
  incidentId: string,
  event: RoomEventView,
): number {
  const listeners = hub().channels.get(incidentId);

  if (!listeners) return 0;

  let delivered = 0;

  for (const listener of [...listeners]) {
    try {
      listener(event);
      delivered += 1;
    } catch {
      // A broken stream is cleaned up by its own abort handler.
    }
  }

  return delivered;
}

export function roomListenerCount(incidentId: string): number {
  return hub().channels.get(incidentId)?.size ?? 0;
}

export function resetRoomHubForTests(): void {
  hub().channels.clear();
}
