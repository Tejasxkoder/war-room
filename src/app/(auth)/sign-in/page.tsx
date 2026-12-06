import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

import { SignInForm } from "@/components/auth/sign-in-form";
import { Logo, Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export const instant = false;

const proof = [
  "Read only tools over logs, metrics and deploys",
  "Every diagnosis carries its citations",
  "Remediation waits for a named human",
];

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="bg-card relative hidden flex-col justify-between border-r p-10 lg:flex">
        <Link
          href="/"
          className="focus-visible:ring-ring w-fit rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
        >
          <Wordmark subtitle="Incident room" />
        </Link>

        <div className="max-w-sm">
          <Logo className="text-foreground size-12" />
          <p className="mt-6 text-2xl leading-8 font-medium tracking-tight">
            Nothing moves in production until someone can point at the evidence.
          </p>
          <ul className="mt-8 space-y-3">
            {proof.map((item) => (
              <li
                key={item}
                className="text-muted-foreground flex gap-3 text-sm"
              >
                <Check
                  aria-hidden="true"
                  className="text-primary mt-0.5 size-4 shrink-0"
                />
                <span className="leading-5">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-dim font-mono text-[11px] tracking-[0.14em] uppercase">
          Preview build. Seeded data, no production access.
        </p>
      </aside>

      <main className="flex flex-col">
        <div className="flex items-center justify-between p-5 sm:p-6">
          <Link
            href="/"
            aria-label="War Room home"
            className="focus-visible:ring-ring rounded-md focus-visible:ring-[3px] focus-visible:outline-none lg:hidden"
          >
            <Wordmark />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-14 sm:px-6">
          <SignInForm next={next} />
        </div>

        <div className="text-dim flex flex-wrap items-center justify-between gap-3 px-5 pb-6 font-mono text-[11px] tracking-[0.14em] uppercase sm:px-6">
          <Link
            href="/"
            className="hover:text-foreground inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to the site
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/legal"
              className="hover:text-foreground transition-colors"
            >
              Legal
            </Link>
            <span>Seeded demo account</span>
          </div>
        </div>
      </main>
    </div>
  );
}
