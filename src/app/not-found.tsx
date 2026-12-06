import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { PublicShell } from "@/components/public/public-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <PublicShell>
      <main
        id="main"
        className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-lg text-center">
          <p className="text-primary font-mono text-xs tracking-[0.18em] uppercase">
            404
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            This room does not exist.
          </h1>
          <p className="text-muted-foreground mt-4 text-base leading-6">
            The page may have moved, or the link may be wrong. The rest of the
            room is still open.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/">
                <ArrowLeft aria-hidden="true" />
                Back home
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/sign-in?next=/overview">
                Open the live demo
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <p className="text-dim mt-8 font-mono text-[11px] leading-5">
            Seeded preview. No production access.
          </p>
        </div>
      </main>
    </PublicShell>
  );
}
