import { ArrowDown, FileText } from "lucide-react";

import {
  citationAnchor,
  citationContext,
  uniqueCitations,
} from "@/lib/agent-runs";
import { cn } from "@/lib/utils";

export function CitationLinks({
  citations,
  className,
}: {
  citations: string[];
  className?: string;
}) {
  const items = uniqueCitations(citations);
  if (items.length === 0) return null;

  return (
    <ul
      aria-label="Citations, jump to source context"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {items.map((citation) => {
        const meta = citationContext(citation);

        return (
          <li key={citation}>
            <a
              href={`#${citationAnchor(citation)}`}
              aria-label={`${meta.label} ${citation}, open source context`}
              className="border-border bg-surface-2 text-text-soft hover:border-accent-line hover:text-primary focus-visible:ring-ring inline-flex max-w-full items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors duration-200 focus-visible:ring-[3px] focus-visible:outline-none"
            >
              <FileText
                aria-hidden="true"
                className="text-dim size-3 shrink-0"
              />
              <span className="break-all">{citation}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function SourceContext({ citations }: { citations: string[] }) {
  const items = uniqueCitations(citations);

  return (
    <section
      aria-labelledby="source-context-title"
      className="border-border bg-card overflow-hidden rounded-lg border"
    >
      <div className="border-border-soft border-b px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="source-context-title" className="text-sm font-semibold">
            Source context
          </h2>
          <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
            {items.length} {items.length === 1 ? "reference" : "references"}
          </span>
        </div>
        <p className="text-muted-foreground mt-1 text-xs leading-5">
          Each citation above jumps here. This preview stores the source
          reference, not the external payload.
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground p-4 text-sm">
          No source references were captured for this run.
        </p>
      ) : (
        <ul className="divide-border-soft divide-y">
          {items.map((citation) => {
            const meta = citationContext(citation);

            return (
              <li
                key={citation}
                id={citationAnchor(citation)}
                tabIndex={-1}
                className="focus-visible:ring-ring scroll-mt-24 px-4 py-3 focus-visible:ring-[3px] focus-visible:outline-none sm:px-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border-border bg-surface-2 text-dim inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase">
                    <ArrowDown aria-hidden="true" className="size-3" />
                    {meta.label}
                  </span>
                  <h3 className="font-mono text-xs break-all">
                    {meta.reference}
                  </h3>
                </div>
                <p className="text-muted-foreground mt-1 text-xs leading-5">
                  {meta.description}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
