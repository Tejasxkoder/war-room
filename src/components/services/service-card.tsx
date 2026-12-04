import Link from "next/link";

import { ServiceChips } from "@/components/incidents/service-chips";
import {
  formatErrorRate,
  formatLatency,
  formatThroughput,
  serviceStatusMeta,
  sparklinePoints,
  type ServiceStatusTone,
  type ServiceView,
} from "@/lib/services";
import { cn } from "@/lib/utils";

const TONES: Record<ServiceStatusTone, string> = {
  ok: "border-border-strong bg-surface-2 text-text-soft",
  degraded: "border-accent-line bg-accent-soft text-primary",
  down: "border-destructive/40 bg-destructive/10 text-destructive",
  unknown: "border-border bg-surface-2 text-dim",
};

const CHART: Record<ServiceStatusTone, string> = {
  ok: "text-dim",
  degraded: "text-primary",
  down: "text-destructive",
  unknown: "text-dim",
};

export function ServiceCard({ service }: { service: ServiceView }) {
  const meta = serviceStatusMeta(service.status);
  const points = sparklinePoints(service.series);
  const samples = service.series.length;

  return (
    <article
      aria-labelledby={`service-${service.id}`}
      className="border-border bg-card hover:border-border-strong rounded-lg border p-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`service-${service.id}`} className="text-base font-semibold">
            <Link
              href={`/incidents?q=${encodeURIComponent(service.name)}`}
              className="focus-visible:ring-ring hover:text-primary rounded-sm break-words focus-visible:ring-[3px] focus-visible:outline-none"
            >
              {service.name}
            </Link>
          </h3>
          <p className="text-dim mt-1 font-mono text-[10px] break-all">
            {service.owner} / {service.id}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
            TONES[meta.tone],
          )}
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-current"
          />
          {meta.label}
        </span>
      </div>

      <dl className="border-border-soft mt-4 grid grid-cols-3 gap-2 border-y py-3">
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            p99
          </dt>
          <dd className="mt-1 font-mono text-sm">
            {formatLatency(service.p99)}
          </dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            Error rate
          </dt>
          <dd className="mt-1 font-mono text-sm">
            {formatErrorRate(service.errorRate)}
          </dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            Throughput
          </dt>
          <dd className="mt-1 font-mono text-sm">
            {formatThroughput(service.rps)}
          </dd>
        </div>
      </dl>

      {points ? (
        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
              p99 trend
            </p>
            <p className="text-dim font-mono text-[10px]">{samples} samples</p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 32"
            preserveAspectRatio="none"
            className={cn("mt-1 h-8 w-full", CHART[meta.tone])}
          >
            <polyline
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      ) : null}

      <div className="border-border-soft mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <p className="text-dim text-[11px]">
          Connections{" "}
          <span className="text-text-soft font-mono">
            {service.connections}
          </span>
        </p>
        <ServiceChips
          services={service.deps}
          label="Dependencies"
          className="justify-end"
        />
      </div>
    </article>
  );
}
