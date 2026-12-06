import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { Prose } from "@/components/docs/prose";
import { PublicShell } from "@/components/public/public-shell";
import { Button } from "@/components/ui/button";
import {
  LEGAL_META,
  LEGAL_REPO_LABEL,
  LEGAL_REPO_URL,
  LEGAL_SECTIONS,
  LEGAL_SUMMARY,
} from "@/lib/legal";

export const metadata: Metadata = {
  title: "Legal and data",
  description:
    "What the War Room preview stores, which cookie it sets and what it deliberately does not do.",
};

export default function LegalPage() {
  return (
    <PublicShell active="legal">
      <main
        id="main"
        className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <header className="border-border border-b pb-8">
          <p className="text-primary font-mono text-xs tracking-[0.18em] uppercase">
            {LEGAL_META.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
            {LEGAL_META.title}
          </h1>
          <Prose
            text={LEGAL_META.description}
            className="text-muted-foreground mt-4 max-w-2xl text-base leading-6"
          />
          <p className="text-dim mt-4 font-mono text-[11px] tracking-[0.14em] uppercase">
            {LEGAL_META.updated}
          </p>
        </header>

        <section
          aria-labelledby="legal-summary-title"
          className="border-accent-line bg-accent-soft mt-8 rounded-lg border p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck
              aria-hidden="true"
              className="text-primary size-4 shrink-0"
            />
            <h2 id="legal-summary-title" className="text-sm font-semibold">
              The short version
            </h2>
          </div>
          <ul className="mt-4 space-y-2">
            {LEGAL_SUMMARY.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="bg-primary mt-2.5 size-1.5 shrink-0 rounded-full"
                />
                <Prose
                  text={item}
                  className="text-text-soft text-sm leading-6"
                />
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10 space-y-10">
          {LEGAL_SECTIONS.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24"
            >
              <div className="flex items-center gap-3">
                <span className="text-primary font-mono text-[11px] tracking-[0.18em]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className="bg-border-strong h-px w-8"
                  aria-hidden="true"
                />
              </div>
              <h2
                id={`${section.id}-title`}
                className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl"
              >
                {section.title}
              </h2>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((text) => (
                  <Prose
                    key={text}
                    text={text}
                    className="text-muted-foreground max-w-3xl text-sm leading-6 sm:text-base"
                  />
                ))}
              </div>
              {section.bullets ? (
                <ul className="mt-4 space-y-2">
                  {section.bullets.map((text) => (
                    <li key={text} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="bg-primary mt-2.5 size-1.5 shrink-0 rounded-full"
                      />
                      <Prose
                        text={text}
                        className="text-muted-foreground text-sm leading-6"
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <section
          aria-labelledby="legal-next-title"
          className="border-border bg-card mt-12 rounded-2xl border p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8"
        >
          <div>
            <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
              Next
            </p>
            <h2
              id="legal-next-title"
              className="mt-2 text-xl font-semibold tracking-tight"
            >
              Read the run steps or open the room.
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              The docs list the routes, limits and failure modes. The demo is
              seeded.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
            <Button asChild>
              <Link href="/docs">Read the docs</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/sign-in?next=/overview">Open the live demo</Link>
            </Button>
          </div>
        </section>

        <p className="text-dim mt-8 font-mono text-[11px] leading-5">
          Source:{" "}
          <Link
            href={LEGAL_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground break-words underline underline-offset-4 transition-colors"
          >
            {LEGAL_REPO_LABEL}
          </Link>
        </p>
      </main>
    </PublicShell>
  );
}
