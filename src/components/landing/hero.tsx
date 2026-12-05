import Link from "next/link";

import { Button } from "@/components/ui/button";
import { LANDING_HERO, LANDING_PREVIEW } from "@/lib/landing";

function TimelineItem({
  label,
  actor,
  text,
  citations,
}: {
  label: string;
  actor: string;
  text: string;
  citations?: readonly string[];
}) {
  return (
    <div className="border-border-strong bg-surface-2 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
          {label}
        </span>
        <span className="text-dim font-mono text-xs">{actor}</span>
      </div>
      <p className="mt-2 text-sm leading-6 break-words">{text}</p>
      {citations && citations.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {citations.map((citation) => (
            <span
              key={citation}
              className="border-border-strong bg-background/50 rounded-full border px-2 py-1 font-mono text-xs break-all"
            >
              {citation}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
        {label}
      </dt>
      <dd className="mt-1 font-mono text-sm">{value}</dd>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-2xl">
      <div className="bg-surface-2 flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <span className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
          Live room
        </span>
        <span aria-hidden="true" className="bg-primary size-1 rounded-full" />
        <p className="min-w-0 flex-1 text-sm font-semibold break-words">
          {LANDING_PREVIEW.title}
        </p>
        <div className="flex items-center gap-2">
          <span className="border-border-strong rounded-full border px-2 py-0.5 font-mono text-xs">
            {LANDING_PREVIEW.severity}
          </span>
          <span className="text-dim hidden font-mono text-xs sm:inline">
            Seeded demo
          </span>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <TimelineItem
            label="Alert"
            actor="monitor"
            text={LANDING_PREVIEW.alert}
          />
          <TimelineItem
            label="Human note"
            actor={LANDING_PREVIEW.owner}
            text={LANDING_PREVIEW.note}
          />
          <TimelineItem
            label="Deploy"
            actor="room"
            text={LANDING_PREVIEW.deploy}
            citations={["deploy#441"]}
          />
          <TimelineItem
            label="Agent case"
            actor="hypothesis"
            text={LANDING_PREVIEW.hypothesis}
            citations={LANDING_PREVIEW.citations}
          />
          <div className="border-border-strong bg-background/40 rounded-xl border p-4">
            <p className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
              Sample source path
            </p>
            <p className="mt-2 font-mono text-xs break-all">
              {LANDING_PREVIEW.source}
            </p>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="border-border-strong bg-surface-2 rounded-xl border p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
                Agent case
              </p>
              <span className="text-primary font-mono text-xs">
                {LANDING_PREVIEW.confidence}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <PreviewMetric
                label="Tool steps"
                value={String(LANDING_PREVIEW.steps)}
              />
              <PreviewMetric label="Tokens" value={LANDING_PREVIEW.tokens} />
              <PreviewMetric label="Run cost" value={LANDING_PREVIEW.cost} />
              <PreviewMetric
                label="Services"
                value={LANDING_PREVIEW.services}
              />
            </dl>
            <div className="border-border-strong bg-background/40 mt-4 rounded-lg border p-3">
              <p className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
                Root cause
              </p>
              <p className="mt-2 text-sm leading-6 break-words">
                {LANDING_PREVIEW.rootCause}
              </p>
            </div>
          </div>

          <div className="border-accent-line bg-accent-soft rounded-xl border p-4">
            <p className="text-primary font-mono text-xs tracking-[0.12em] uppercase">
              Approval
            </p>
            <p className="mt-2 text-sm font-semibold break-words">
              {LANDING_PREVIEW.approvalAction}
            </p>
            <p className="text-muted-foreground mt-1 text-sm leading-6 break-words">
              {LANDING_PREVIEW.approvalDetail}
            </p>
            <p className="text-primary mt-3 font-mono text-xs">
              {LANDING_PREVIEW.approvalState}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-6xl px-4 pt-24 pb-16 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="mx-auto max-w-[680px] text-center">
        <p className="hero-rise text-primary font-mono text-xs tracking-[0.18em] uppercase">
          {LANDING_HERO.eyebrow}
        </p>
        <h1
          id="hero-title"
          className="hero-title hero-rise hero-rise-delay-1 mt-4 text-4xl leading-none font-semibold tracking-tight sm:text-6xl"
        >
          {LANDING_HERO.headlineLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="hero-rise hero-rise-delay-2 text-muted-foreground mt-6 text-lg leading-7">
          {LANDING_HERO.subheadline}
        </p>
        <div className="hero-rise hero-rise-delay-3 mt-8">
          <Button asChild className="text-base">
            <Link href="/sign-in?next=/overview">
              {LANDING_HERO.primaryCta}
            </Link>
          </Button>
        </div>
        <p className="hero-rise hero-rise-delay-4 text-muted-foreground mt-4 text-sm font-medium">
          {LANDING_HERO.proof}
        </p>
        <p className="hero-rise hero-rise-delay-4 text-dim mt-2 text-xs">
          {LANDING_HERO.note}
        </p>
      </div>

      <div className="hero-rise hero-rise-delay-5 mt-12 sm:mt-16">
        <HeroPreview />
      </div>
    </section>
  );
}
