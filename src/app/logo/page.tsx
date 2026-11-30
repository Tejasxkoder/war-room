import type { Metadata } from "next";
import Link from "next/link";

import { AppIcon, Logo, Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Brand",
  description: "The War Room mark, lockup, app icon and color rules.",
  robots: {
    index: false,
    follow: false,
  },
};

const markSizes = [
  { label: "96 px", className: "size-24" },
  { label: "48 px", className: "size-12" },
  { label: "24 px", className: "size-6" },
  { label: "16 px", className: "size-4" },
];

const appIconSizes = [
  { label: "64 px", className: "size-16" },
  { label: "32 px", className: "size-8" },
  { label: "16 px", className: "size-4" },
  { label: "SVG tile", className: "size-16" },
];

const specs = [
  { label: "Grid", value: "64 × 64" },
  { label: "W width", value: "42 units" },
  { label: "Stroke", value: "5.5 units" },
  { label: "Node", value: "14 units" },
  { label: "Core", value: "5 units" },
  { label: "Clear space", value: "7 units" },
  { label: "Caps and joins", value: "round" },
];

const swatches = [
  { name: "Signal", value: "#F2A649" },
  { name: "Ink", value: "#1A1200" },
  { name: "Paper", value: "#F7F5F0" },
  { name: "Night", value: "#000000" },
];

const rules = [
  { text: "Keep the W in the text color.", negative: false },
  { text: "Keep the node amber on every surface.", negative: false },
  { text: "Use the app icon for small square spaces.", negative: false },
  { text: "Do not rotate, outline or add a shadow.", negative: true },
  { text: "Do not recolor the node to match a status.", negative: true },
  { text: "Do not place the mark on a busy photo.", negative: true },
];

export default function BrandPage() {
  return (
    <div className="min-h-dvh">
      <header className="bg-background/80 sticky top-0 z-30 border-b backdrop-blur-md">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center gap-4 px-6">
          <Link
            href="/"
            aria-label="War Room home"
            className="focus-visible:ring-ring rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
          >
            <Wordmark />
          </Link>
          <nav
            aria-label="Brand links"
            className="ml-auto flex items-center gap-1"
          >
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground hover:bg-accent rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Home
            </Link>
            <Link
              href="/logo"
              aria-current="page"
              className="text-foreground bg-accent rounded-md px-2.5 py-1.5 text-sm font-medium"
            >
              Brand
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6">
        <section className="py-20 pb-12">
          <p className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
            Brand / v0.1
          </p>
          <h1 className="hero-title mt-3 max-w-[680px] text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            One trace, one decision.
          </h1>
          <p className="text-muted-foreground mt-4 max-w-[680px] text-base leading-6">
            The mark is a W drawn as a signal trace. The amber node is the
            incident. The dark core is the human decision at the center of it.
          </p>

          <div className="bg-card mt-12 flex flex-wrap items-center gap-8 rounded-2xl border p-6 sm:p-10">
            <Logo
              className="text-foreground size-36 shrink-0"
              title="War Room mark"
            />
            <div className="flex flex-col gap-1">
              <span className="text-4xl font-semibold tracking-tight">
                War Room
              </span>
              <span className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
                Incident workspace
              </span>
            </div>
          </div>
        </section>

        <section className="border-t py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">The mark</h2>
            <p className="text-muted-foreground max-w-[520px] text-sm leading-5">
              Four sizes, one geometry. The node stays amber at every size. The
              W takes the text color, so the mark works on dark, paper and any
              flat surface.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {markSizes.map((item) => (
              <div
                key={item.label}
                className="bg-card flex min-h-48 flex-col items-center justify-center gap-4 rounded-2xl border p-6"
              >
                <Logo className={cn("text-foreground", item.className)} />
                <span className="text-dim font-mono text-xs tracking-[0.06em] uppercase">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Lockups</h2>
            <p className="text-muted-foreground max-w-[520px] text-sm leading-5">
              Horizontal for product chrome. Stacked for larger surfaces. Keep
              the gap at one node width, not more.
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="bg-card flex min-h-48 items-center justify-center rounded-2xl border p-10">
              <span className="inline-flex items-center gap-3">
                <Logo className="text-foreground size-8" />
                <span className="text-2xl font-semibold tracking-tight">
                  War Room
                </span>
              </span>
            </div>
            <div className="bg-card flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border p-10">
              <Logo className="text-foreground size-12" />
              <span className="text-xl font-semibold tracking-tight">
                War Room
              </span>
              <span className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
                Incident workspace
              </span>
            </div>
          </div>
        </section>

        <section className="border-t py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">App icon</h2>
            <p className="text-muted-foreground max-w-[520px] text-sm leading-5">
              The tile is signal amber with an ink W. The node is removed at
              small sizes so the monogram stays legible at 16 px.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {appIconSizes.map((item) => (
              <div
                key={item.label}
                className="bg-card flex flex-col items-center gap-3 rounded-2xl border p-6"
              >
                <AppIcon className={item.className} />
                <span className="text-dim font-mono text-xs tracking-[0.06em] uppercase">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <a href="/brand/logo-mark.svg" download>
                Download the mark
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href="/brand/app-icon.svg" download>
                Download the app icon
              </a>
            </Button>
          </div>
        </section>

        <section className="border-t py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">
              Construction
            </h2>
            <p className="text-muted-foreground max-w-[520px] text-sm leading-5">
              A 64 unit grid. The W spans 42 units, the stroke is 5.5, the node
              is 14, and the core is 5. The node sits at the center peak, not
              above it.
            </p>
          </div>
          <div className="bg-card mt-6 grid items-center gap-6 rounded-2xl border p-6 md:grid-cols-2">
            <div className="construction-board border-border-soft mx-auto aspect-square w-full max-w-[320px] rounded-xl border">
              <Logo className="text-foreground size-full" />
            </div>
            <div className="flex flex-col gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-border-soft text-dim flex justify-between gap-4 border-b pb-2 font-mono text-xs tracking-[0.04em] last:border-0 last:pb-0"
                >
                  <span>{spec.label}</span>
                  <b className="text-muted-foreground text-right font-normal">
                    {spec.value}
                  </b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">
              Color and use
            </h2>
            <p className="text-muted-foreground max-w-[520px] text-sm leading-5">
              Amber is the signal, not a background wash. Use it for the node,
              the primary action and one accent per screen.
            </p>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-sm font-semibold">Palette</h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {swatches.map((swatch) => (
                  <span key={swatch.name} className="flex flex-col gap-1">
                    <i
                      className="block h-14 rounded-lg border"
                      style={{ backgroundColor: swatch.value }}
                    />
                    <span className="text-muted-foreground font-mono text-xs">
                      {swatch.name} {swatch.value}
                    </span>
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-sm font-semibold">Rules</h3>
              <div className="mt-4 flex flex-col gap-3">
                {rules.map((rule) => (
                  <span
                    key={rule.text}
                    className="text-muted-foreground flex gap-2 text-sm leading-5"
                  >
                    <b
                      className={cn(
                        "font-mono font-normal",
                        rule.negative ? "text-dim" : "text-primary",
                      )}
                    >
                      {rule.negative ? "−" : "+"}
                    </b>
                    {rule.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="text-dim mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8 font-mono text-xs tracking-[0.05em] uppercase">
          <span>War Room · Brand v0.1</span>
          <span className="flex items-center gap-2">
            <Link
              href="/"
              className="hover:text-foreground transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Home
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/logo" aria-current="page" className="text-foreground">
              Brand
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
