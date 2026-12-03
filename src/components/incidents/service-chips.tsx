import { cn } from "@/lib/utils";

export function ServiceChips({
  services,
  label = "Affected services",
  className,
}: {
  services: string[];
  label?: string;
  className?: string;
}) {
  if (services.length === 0) {
    return <span className="text-dim text-xs">None linked</span>;
  }

  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {services.map((service) => (
        <li
          key={service}
          className="border-border bg-surface-2 text-text-soft rounded-full border px-2 py-0.5 font-mono text-[11px]"
        >
          {service}
        </li>
      ))}
    </ul>
  );
}
