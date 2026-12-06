import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

import { PublicNav } from "./public-nav";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs" },
  { label: "Legal", href: "/legal" },
  { label: "Brand", href: "/logo" },
  {
    label: "Source",
    href: "https://github.com/Tejasxkoder/war-room",
    external: true,
  },
] as const;

export function PublicShell({
  children,
  active,
}: {
  children: ReactNode;
  active?: "docs" | "legal";
}) {
  return (
    <div className="bg-background text-foreground flex min-h-dvh flex-col">
      <a
        href="#main"
        className="focus:bg-card focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:ring-[3px] focus:outline-none"
      >
        Skip to content
      </a>

      <header className="border-border bg-background/90 sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-[60px] w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="focus-visible:ring-ring shrink-0 rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
          >
            <Wordmark />
          </Link>
          <PublicNav active={active} />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/sign-in?next=/overview">Open demo</Link>
            </Button>
          </div>
        </div>
      </header>

      {children}

      <footer className="border-border mt-auto border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
          <div className="max-w-sm">
            <Wordmark subtitle="Incident room" />
            <p className="text-dim mt-3 font-mono text-[11px] leading-5">
              Preview build. Seeded data, no production access.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                {...("external" in item
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                className="text-muted-foreground hover:text-foreground text-sm transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
