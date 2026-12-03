import type { LucideIcon } from "lucide-react";

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <div className="border-border bg-card hover:border-border-strong rounded-lg border p-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-dim font-mono text-[11px] tracking-[0.14em] uppercase">
          {label}
        </p>
        <Icon aria-hidden="true" className="text-dim size-4 shrink-0" />
      </div>
      <p className="mt-3 font-mono text-[28px] leading-none tracking-tight">
        {value}
      </p>
      <p className="text-muted-foreground mt-2 text-xs leading-5">{hint}</p>
    </div>
  );
}
