import type { Metadata } from "next";
import {
  CircleCheck,
  CircleX,
  Server,
  TriangleExclamationPoint,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/overview/kpi-card";
import { ServiceCard } from "@/components/services/service-card";
import { listServices } from "@/lib/services-data";
import { summarizeServiceHealth } from "@/lib/services";

export const metadata: Metadata = { title: "Services" };
export const instant = false;

export default async function ServicesPage() {
  const services = await listServices();
  const health = summarizeServiceHealth(services);
  const degradedNames = services
    .filter((service) => service.status === "degraded")
    .map((service) => service.name);
  const downNames = services
    .filter((service) => service.status === "down")
    .map((service) => service.name);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Services"
        description="Health, p99, error rate, throughput, and the owner to call for every service behind the room."
        meta={
          <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
            Seeded demo data
          </span>
        }
      />

      <section
        aria-label="Service health summary"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          label="Healthy"
          value={String(health.ok)}
          hint={
            health.ok === services.length && services.length > 0
              ? "Every service reports ok"
              : "Reporting ok right now"
          }
          icon={CircleCheck}
        />
        <KpiCard
          label="Degraded"
          value={String(health.degraded)}
          hint={
            degradedNames.length
              ? degradedNames.join(", ")
              : "No service is degraded"
          }
          icon={TriangleExclamationPoint}
        />
        <KpiCard
          label="Down"
          value={String(health.down)}
          hint={
            downNames.length ? downNames.join(", ") : "No service is down"
          }
          icon={CircleX}
        />
        <KpiCard
          label="Services"
          value={String(health.total)}
          hint="Unhealthy services appear first"
          icon={Server}
        />
      </section>

      <section aria-labelledby="service-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="service-list-title" className="text-lg font-semibold">
              Services by health
            </h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Each card uses the seeded metric sample and the same incident
              search as the rest of the app.
            </p>
          </div>
          <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
            {services.length} total
          </span>
        </div>

        {services.length === 0 ? (
          <div className="border-border-strong bg-card mt-4 rounded-lg border p-6">
            <p className="text-sm font-semibold">No services yet</p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Run `pnpm db:seed` to load the demo services.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
