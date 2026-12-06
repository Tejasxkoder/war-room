import type { Metadata } from "next";
import { BookOpen, CircleAlert } from "lucide-react";

import { DocsSections } from "@/components/docs/docs-sections";
import { PublicShell } from "@/components/public/public-shell";
import { DOCS_META, DOCS_SECTIONS } from "@/lib/docs";

export const metadata: Metadata = {
  title: "Docs",
  description:
    "Run the War Room preview, call its API and read the limits, environment keys and troubleshooting notes.",
};

export default function DocsPage() {
  return (
    <PublicShell active="docs">
      <main
        id="main"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <header className="border-border border-b pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border-accent-line bg-accent-soft text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
              <BookOpen aria-hidden="true" className="size-3.5" />
              {DOCS_META.eyebrow}
            </span>
            {DOCS_META.badges.map((badge) => (
              <span
                key={badge}
                className="border-border-strong bg-card text-dim inline-flex rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase"
              >
                {badge}
              </span>
            ))}
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {DOCS_META.title}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-6 sm:text-lg">
            {DOCS_META.description}
          </p>

          <div className="border-accent-line bg-accent-soft mt-6 flex items-start gap-3 rounded-lg border p-4">
            <CircleAlert
              aria-hidden="true"
              className="text-primary mt-0.5 size-4 shrink-0"
            />
            <p className="text-sm leading-6">
              <span className="font-semibold">Preview gap.</span>{" "}
              {DOCS_META.notice}
            </p>
          </div>
        </header>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <nav
            aria-labelledby="docs-nav-title"
            className="border-border bg-card rounded-lg border p-4 lg:sticky lg:top-[84px]"
          >
            <h2
              id="docs-nav-title"
              className="text-dim font-mono text-[11px] tracking-[0.18em] uppercase"
            >
              On this page
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-1">
              {DOCS_SECTIONS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-muted-foreground hover:bg-surface-2 hover:text-foreground focus-visible:bg-surface-2 focus-visible:text-foreground block rounded-md px-2 py-1.5 text-sm transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <DocsSections />
        </div>
      </main>
    </PublicShell>
  );
}
