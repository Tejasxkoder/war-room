import Link from "next/link";

import {
  formatDateTime,
  formatRelativeTime,
  type RecentEventView,
} from "@/lib/incidents";

function actorDot(actorType: string): string {
  if (actorType === "agent") return "bg-primary";
  if (actorType === "human") return "bg-foreground";
  return "bg-dim";
}

export function RecentActivity({
  events,
  now,
}: {
  events: RecentEventView[];
  now: number;
}) {
  return (
    <section
      aria-labelledby="recent-activity-title"
      className="border-border bg-card flex flex-col rounded-lg border"
    >
      <div className="border-border-soft flex items-center justify-between gap-3 border-b px-4 py-3">
        <h2 id="recent-activity-title" className="text-sm font-semibold">
          Recent activity
        </h2>
        <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
          All incidents
        </span>
      </div>

      {events.length === 0 ? (
        <p className="text-muted-foreground flex-1 p-4 text-sm">
          No activity yet. Notes, alerts and agent steps will land here.
        </p>
      ) : (
        <ol className="divide-border-soft divide-y">
          {events.map((event) => (
            <li key={event.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 rounded-full ${actorDot(event.actorType)}`}
                  />
                  <span className="truncate text-[11px] font-medium">
                    {event.actorName}
                  </span>
                  <span className="text-dim shrink-0 font-mono text-[10px] tracking-[0.1em] uppercase">
                    {event.kind}
                  </span>
                </div>
                <time
                  dateTime={event.at.toISOString()}
                  title={formatDateTime(event.at)}
                  className="text-dim shrink-0 font-mono text-[10px]"
                >
                  {formatRelativeTime(event.at, now)}
                </time>
              </div>
              <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-5">
                {event.text}
              </p>
              <Link
                href={`/incidents/${event.incidentId}`}
                className="text-dim hover:text-foreground focus-visible:ring-ring mt-1 inline-block max-w-full truncate font-mono text-[10px] transition-colors duration-200 focus-visible:ring-[3px] focus-visible:outline-none"
              >
                {event.incidentTitle}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
