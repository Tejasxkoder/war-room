import Link from "next/link";

import { Logo, Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between px-6">
          <Link
            href="/"
            aria-label="War Room home"
            className="focus-visible:ring-ring rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
          >
            <Wordmark />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="grid flex-1 place-items-center px-4 py-16">
        <div className="w-full max-w-xl text-center">
          <Logo className="text-foreground mx-auto size-16" title="War Room" />
          <p className="text-primary mt-6 font-mono text-xs tracking-[0.22em] uppercase">
            Build 02
          </p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">
            War Room
          </h1>
          <p className="text-muted-foreground mt-5 text-base leading-6">
            The design system is in place. Tokens, type, the Signal W mark and a
            theme toggle that remembers your choice.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/logo">Open the brand page</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/api/health">Open health check</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
