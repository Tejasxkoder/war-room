import {
  runStatusMeta,
  verdictMeta,
  type RunStatusTone,
  type VerdictTone,
} from "@/lib/agent-runs";
import { cn } from "@/lib/utils";

const RUN_TONES: Record<RunStatusTone, string> = {
  waiting: "border-accent-line bg-accent-soft text-primary",
  done: "border-border-strong bg-surface-2 text-text-soft",
  running: "border-accent-line bg-accent-soft text-primary",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  unknown: "border-border bg-surface-2 text-dim",
};

const VERDICT_TONES: Record<VerdictTone, string> = {
  correct: "border-accent-line bg-accent-soft text-primary",
  probable: "border-accent-line bg-accent-soft text-primary",
  partial: "border-border-strong bg-surface-2 text-text-soft",
  wrong: "border-destructive/40 bg-destructive/10 text-destructive",
  unknown: "border-border bg-surface-2 text-dim",
};

export function RunStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const meta = runStatusMeta(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
        RUN_TONES[meta.tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function VerdictBadge({
  verdict,
  className,
}: {
  verdict: string;
  className?: string;
}) {
  const meta = verdictMeta(verdict);

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
        VERDICT_TONES[meta.tone],
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
