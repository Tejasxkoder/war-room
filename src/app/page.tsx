import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-16">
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
  );
}
