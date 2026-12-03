import { statusMeta, type StatusTone } from "@/lib/incidents";
import { cn } from "@/lib/utils";

const TONES: Record<StatusTone, string> = {
  open: "border-accent-line bg-accent-soft text-primary",
  resolved: "border-border-strong bg-surface-2 text-text-soft",
  unknown: "border-border bg-surface-2 text-dim",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const meta = statusMeta(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] tracking-[0.08em] uppercase",
        TONES[meta.tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
