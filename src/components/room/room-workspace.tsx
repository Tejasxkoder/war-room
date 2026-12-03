"use client";

import { useEffect, useState } from "react";

import {
  mergeRoomEvent,
  type RoomApprovalView,
  type RoomEventView,
  type RoomRunView,
} from "@/lib/room";
import { cn } from "@/lib/utils";

import { AgentRunCard } from "./agent-run-card";
import { ApprovalPanel } from "./approval-panel";
import { NoteComposer } from "./note-composer";
import { RoomTimeline } from "./room-timeline";

type LiveState = "connecting" | "live" | "reconnecting";

const LIVE_LABEL: Record<LiveState, string> = {
  connecting: "Connecting",
  live: "Live",
  reconnecting: "Reconnecting",
};

async function requestApproval(
  incidentId: string,
): Promise<RoomApprovalView | null> {
  const response = await fetch(
    `/api/incidents/${encodeURIComponent(incidentId)}/approval`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Approval request failed.");
  }

  const payload = (await response.json()) as {
    approval?: RoomApprovalView | null;
  };

  return payload.approval ?? null;
}

function LiveStatus({ state }: { state: LiveState }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase",
        state === "live"
          ? "text-primary"
          : state === "reconnecting"
            ? "text-destructive"
            : "text-dim",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          state === "live"
            ? "bg-primary animate-pulse"
            : state === "reconnecting"
              ? "bg-destructive"
              : "bg-dim",
        )}
      />
      {LIVE_LABEL[state]}
    </span>
  );
}

export function RoomWorkspace({
  incidentId,
  initialEvents,
  initialApproval,
  initialRun,
  initialNow,
}: {
  incidentId: string;
  initialEvents: RoomEventView[];
  initialApproval: RoomApprovalView | null;
  initialRun: RoomRunView | null;
  initialNow: number;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [approval, setApproval] = useState(initialApproval);
  const [now, setNow] = useState(initialNow);
  const [live, setLive] = useState<LiveState>("connecting");
  const [decisionPending, setDecisionPending] = useState(false);
  const [decisionError, setDecisionError] = useState("");

  const since = initialEvents.at(-1)?.id ?? null;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const query = since ? `?since=${encodeURIComponent(since)}` : "";
    const source = new EventSource(
      `/api/incidents/${encodeURIComponent(incidentId)}/events/stream${query}`,
    );

    source.onopen = () => setLive("live");
    source.onerror = () => setLive("reconnecting");

    const onRoom = (message: Event) => {
      try {
        const event = JSON.parse(
          (message as MessageEvent<string>).data,
        ) as RoomEventView;

        if (!event || typeof event.id !== "string") return;

        setEvents((current) => mergeRoomEvent(current, event));

        if (event.kind === "decision") {
          void requestApproval(incidentId)
            .then((next) => setApproval(next))
            .catch(() => {});
        }
      } catch {
        // Ignore malformed frames and wait for the next event.
      }
    };

    source.addEventListener("room", onRoom);

    return () => {
      source.removeEventListener("room", onRoom);
      source.close();
    };
  }, [incidentId, since]);

  function handlePosted(event: RoomEventView) {
    setEvents((current) => mergeRoomEvent(current, event));
  }

  async function decide(decision: "approved" | "rejected") {
    if (decisionPending) return;

    setDecisionPending(true);
    setDecisionError("");

    try {
      const response = await fetch(
        `/api/incidents/${encodeURIComponent(incidentId)}/approval`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        approval?: RoomApprovalView;
        event?: RoomEventView;
        error?: string;
      } | null;

      if (!response.ok) {
        setDecisionError(
          payload?.error ?? "Could not record the decision. Try again.",
        );

        if (response.status === 409) {
          void requestApproval(incidentId)
            .then((next) => setApproval(next))
            .catch(() => {});
        }

        return;
      }

      if (payload?.approval) {
        setApproval(payload.approval);
      }

      const event = payload?.event;
      if (event) {
        setEvents((current) => mergeRoomEvent(current, event));
      }
    } catch {
      setDecisionError(
        "Could not reach the room. Check the connection and try again.",
      );
    } finally {
      setDecisionPending(false);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
      <section
        aria-labelledby="timeline-title"
        className="border-border bg-card order-2 min-w-0 overflow-hidden rounded-lg border xl:col-start-1 xl:row-span-2 xl:row-start-1"
      >
        <div className="border-border-soft flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
          <div className="flex items-baseline gap-2">
            <h2 id="timeline-title" className="text-sm font-semibold">
              Timeline
            </h2>
            <span className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
              {events.length} events
            </span>
          </div>
          <LiveStatus state={live} />
        </div>

        <div className="px-4 py-5 sm:px-5">
          <RoomTimeline events={events} now={now} />
        </div>

        <NoteComposer incidentId={incidentId} onPosted={handlePosted} />
      </section>

      <div className="order-1 xl:col-start-2 xl:row-start-1">
        <ApprovalPanel
          approval={approval}
          pending={decisionPending}
          error={decisionError}
          onDecide={decide}
        />
      </div>

      <div className="order-3 xl:col-start-2 xl:row-start-2">
        <AgentRunCard run={initialRun} now={now} />
      </div>
    </div>
  );
}
