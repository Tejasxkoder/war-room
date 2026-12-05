import Link from "next/link";

import { Wordmark } from "@/components/brand/logo";
import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";
import {
  LANDING_BENEFITS,
  LANDING_FAQ,
  LANDING_FINAL_CTA,
  LANDING_FOOTER_LINKS,
  LANDING_FOOTER_NOTE,
  LANDING_STEPS,
  LANDING_STORY,
} from "@/lib/landing";

function Eyebrow({ children }: { children: string }) {
  return (
    <p className="text-primary font-mono text-xs tracking-[0.18em] uppercase">
      {children}
    </p>
  );
}

export function StorySection() {
  return (
    <section
      aria-labelledby="story-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <Reveal>
        <div className="max-w-[680px]">
          <Eyebrow>{LANDING_STORY.eyebrow}</Eyebrow>
          <h2
            id="story-title"
            className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            {LANDING_STORY.title}
          </h2>
          <p className="text-muted-foreground mt-4 text-base leading-6">
            {LANDING_STORY.body}
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="border-border bg-card rounded-2xl border p-6">
            <h3 className="text-xl font-semibold tracking-tight">
              {LANDING_STORY.beforeTitle}
            </h3>
            <ul className="text-muted-foreground mt-4 list-disc space-y-3 pl-4 text-sm leading-6">
              {LANDING_STORY.before.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="border-accent-line bg-accent-soft rounded-2xl border p-6">
            <h3 className="text-xl font-semibold tracking-tight">
              {LANDING_STORY.afterTitle}
            </h3>
            <ul className="marker:text-primary mt-4 list-disc space-y-3 pl-4 text-sm leading-6">
              {LANDING_STORY.after.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function BenefitsSection() {
  return (
    <section
      aria-labelledby="benefits-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <Reveal>
        <div className="max-w-[680px]">
          <Eyebrow>What the room gives you</Eyebrow>
          <h2
            id="benefits-title"
            className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            Fast is useful. Checkable is the bar.
          </h2>
          <p className="text-muted-foreground mt-4 text-base leading-6">
            Every part of the room is built for the moment a responder has to
            decide whether to trust the agent.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {LANDING_BENEFITS.map((benefit) => (
            <article
              key={benefit.number}
              className="border-border bg-card rounded-2xl border p-6"
            >
              <p className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
                {benefit.number}
              </p>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">
                {benefit.title}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {benefit.body}
              </p>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function LoopSection() {
  return (
    <section
      id="loop"
      aria-labelledby="loop-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <Reveal>
        <div className="max-w-[680px]">
          <Eyebrow>How the loop works</Eyebrow>
          <h2
            id="loop-title"
            className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            One room. Three moves.
          </h2>
          <p className="text-muted-foreground mt-4 text-base leading-6">
            The agent does the reading. The human keeps the call.
          </p>
        </div>

        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {LANDING_STEPS.map((step) => (
            <li
              key={step.number}
              className="border-border bg-card rounded-2xl border p-6"
            >
              <p className="text-primary font-mono text-xs tracking-[0.14em] uppercase">
                {step.number}
              </p>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <Reveal>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2
              id="faq-title"
              className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
            >
              Questions that should be answered.
            </h2>
            <p className="text-muted-foreground mt-4 text-base leading-6">
              The preview is honest about what it does and what it does not do.
            </p>
          </div>

          <div className="space-y-3">
            {LANDING_FAQ.map((item) => (
              <details
                key={item.question}
                className="group border-border bg-card rounded-xl border"
              >
                <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-base font-medium focus-visible:ring-[3px] focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                  <span className="break-words">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-dim group-open:text-foreground relative size-4 shrink-0"
                  >
                    <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 rounded-full bg-current" />
                    <span className="absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-90" />
                  </span>
                </summary>
                <p className="text-muted-foreground px-4 pb-4 text-sm leading-6">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
      <Reveal>
        <div className="border-border bg-card rounded-2xl border p-8 sm:p-12">
          <div className="max-w-[680px]">
            <Eyebrow>{LANDING_FINAL_CTA.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              {LANDING_FINAL_CTA.title}
            </h2>
            <p className="text-muted-foreground mt-4 text-base leading-6">
              {LANDING_FINAL_CTA.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="text-base">
                <Link href="/sign-in?next=/overview">
                  {LANDING_FINAL_CTA.primaryCta}
                </Link>
              </Button>
              <Button asChild variant="outline" className="text-base">
                <Link href="#benchmark">{LANDING_FINAL_CTA.secondaryCta}</Link>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-border border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <Wordmark subtitle="Incident room" />
        <p className="text-dim max-w-md font-mono text-xs leading-5">
          {LANDING_FOOTER_NOTE}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-4">
          {LANDING_FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground text-sm transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
