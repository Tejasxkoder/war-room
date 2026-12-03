import { severityMeta, type SeverityTone } from "@/lib/incidents";
import { cn } from "@/lib/utils";

const TONES: Record<SeverityTone, string> = {
  critical: "border-destructive/40 bg-destructive/10 text-destructive",
  high: "border-accent-line bg-accent-soft text-primary",
  medium: "border-border-strong bg-surface-2 text-text-soft",
  low: "border-border bg-surface-2 text-dim",
  unknown: "border-border bg-surface-2 text-dim",
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: number;
  className?: string;
}) {
  const meta = severityMeta(severity);

  return (
    <span
      aria-label={`Severity ${severity}, ${meta.label}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] tracking-[0.08em] uppercase",
        TONES[meta.tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      SEV {severity}
    </span>
  );
}
