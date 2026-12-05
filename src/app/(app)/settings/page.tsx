import type { Metadata } from "next";
import { Database, ShieldCheck, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { getSettings } from "@/lib/settings-data";

export const metadata: Metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="The rules stored for this workspace. Changes save to Postgres and reload on the next visit."
        meta={
          <span className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
            Seeded demo data
          </span>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SettingsForm settings={settings} />

        <aside className="space-y-4">
          <section
            aria-labelledby="settings-changes-title"
            className="border-border bg-card rounded-lg border p-5"
          >
            <div className="flex items-center gap-2">
              <Database aria-hidden="true" className="text-primary size-4" />
              <h2 id="settings-changes-title" className="text-sm font-semibold">
                What this changes
              </h2>
            </div>
            <ul className="text-muted-foreground mt-3 space-y-2 text-sm leading-6">
              <li>Values save to Postgres and reload on the next visit.</li>
              <li>
                The approval threshold and policy flags are stored, not
                executed.
              </li>
              <li>
                No model call, Slack message or retention job runs in this
                preview.
              </li>
            </ul>
          </section>

          <section
            aria-labelledby="settings-manual-title"
            className="border-border bg-card rounded-lg border p-5"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="text-primary size-4" />
              <h2 id="settings-manual-title" className="text-sm font-semibold">
                Manual by design
              </h2>
            </div>
            <p className="text-muted-foreground mt-3 text-sm leading-6">
              The live room still asks a human before a remediation action is
              recorded. A saved threshold does not approve anything on its own.
            </p>
          </section>

          <section
            aria-labelledby="settings-model-title"
            className="border-border bg-card rounded-lg border p-5"
          >
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden="true" className="text-primary size-4" />
              <h2 id="settings-model-title" className="text-sm font-semibold">
                Model and channel
              </h2>
            </div>
            <p className="text-muted-foreground mt-3 text-sm leading-6">
              The model id and alert channel are workspace labels in this
              preview. Wire a provider and Slack app before pointing them at a
              real workspace.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
