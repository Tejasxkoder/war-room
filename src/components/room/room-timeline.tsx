import { Activity, Bot, ShieldCheck, User } from "lucide-react";

import { formatDateTime, formatRelativeTime } from "@/lib/incidents";
import {
  eventKindMeta,
  type RoomEventTone,
  type RoomEventView,
} from "@/lib/room";
import { cn } from "@/lib/utils";

import { CitationChips } from "./citation-chips";

const TONE: Record<RoomEventTone, string> = {
  danger: "border-destructive/40 bg-destructive/10 text-destructive",
  accent: "border-accent-line bg-accent-soft text-primary",
  neutral: "border-border-strong bg-surface-2 text-text-soft",
  success: "border-accent-line bg-accent-soft text-primary",
  muted: "border-border bg-surface-2 text-dim",
};

const BADGE: Record<RoomEventTone, string> = {
  danger: "border-destructive/30 text-destructive",
  accent: "border-accent-line text-primary",
  neutral: "border-border-strong text-text-soft",
  success: "border-accent-line text-primary",
  muted: "border-border text-dim",
};

function ActorIcon({ actorType, kind }: { actorType: string; kind: string }) {
  if (actorType === "agent") {
    return <Bot aria-hidden="true" className="size-3.5" />;
  }

  if (kind === "decision") {
    return <ShieldCheck aria-hidden="true" className="size-3.5" />;
  }

  if (actorType === "system") {
    return <Activity aria-hidden="true" className="size-3.5" />;
  }

  return <User aria-hidden="true" className="size-3.5" />;
}

export function RoomTimeline({
  events,
  now,
}: {
  events: RoomEventView[];
  now: number;
}) {
  if (events.length === 0) {
    return (
      <p className="text-muted-foreground text-sm leading-6">
        No events yet. Add the first note to start the shared timeline.
      </p>
    );
  }

  return (
    <ol aria-label="Incident timeline">
      {events.map((event, index) => {
        const meta = eventKindMeta(event.kind);
        const at = new Date(event.at);
        const isLast = index === events.length - 1;

        return (
          <li
            key={event.id}
            className={cn("relative flex gap-3 sm:gap-4", isLast ? "" : "pb-5")}
          >
            <div className="relative flex w-7 shrink-0 justify-center">
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className="bg-border-soft absolute top-7 bottom-0 w-px"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-7 items-center justify-center rounded-full border",
                  TONE[meta.tone],
                )}
              >
                <ActorIcon actorType={event.actorType} kind={event.kind} />
              </span>
            </div>

            <article className="border-border-soft bg-surface-2/40 min-w-0 flex-1 rounded-md border px-3 py-3 sm:px-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-semibold">{event.actorName}</span>
                <span
                  className={cn(
                    "rounded-full border px-1.5 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
                    BADGE[meta.tone],
                  )}
                >
                  {meta.label}
                </span>
                <time
                  dateTime={event.at}
                  title={formatDateTime(at)}
                  className="text-dim ml-auto font-mono text-[10px] whitespace-nowrap"
                >
                  {formatRelativeTime(at, now)}
                </time>
              </div>

              <p className="text-text-soft mt-2 text-sm leading-6 break-words whitespace-pre-wrap">
                {event.text}
              </p>

              <CitationChips citations={event.citations} className="mt-3" />
            </article>
          </li>
        );
      })}
    </ol>
  );
}
