import { FileText } from "lucide-react";

import { cn } from "@/lib/utils";

export function CitationChips({
  citations,
  className,
}: {
  citations: string[];
  className?: string;
}) {
  if (citations.length === 0) return null;

  return (
    <ul
      aria-label="Citations"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {citations.map((citation) => (
        <li
          key={citation}
          className="border-border bg-surface-2 text-text-soft inline-flex max-w-full items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px]"
        >
          <FileText aria-hidden="true" className="text-dim size-3 shrink-0" />
          <span className="break-all">{citation}</span>
        </li>
      ))}
    </ul>
  );
}
