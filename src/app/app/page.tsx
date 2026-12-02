import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { KeyRound, ShieldCheck, Timer } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSession } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Room",
  robots: { index: false, follow: false },
};

export const instant = false;

const notes = [
  {
    icon: ShieldCheck,
    title: "Signed session",
    body: "The session is a signed cookie, valid for twelve hours.",
  },
  {
    icon: Timer,
    title: "Short lived code",
    body: "OTP tickets expire after five minutes.",
  },
  {
    icon: KeyRound,
    title: "Single use",
    body: "A code works once. Reuse and expiry are rejected.",
  },
];

export default async function AppPage() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in?next=/app");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-4 px-6">
          <Link
            href="/"
            aria-label="War Room home"
            className="focus-visible:ring-ring rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
          >
            <Wordmark subtitle="Room" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-6 py-16">
        <div className="border-border-strong bg-card w-full rounded-lg border p-8 sm:p-10">
          <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
            Build 04
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            The room is open.
          </h1>
          <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-6">
            You are signed in as{" "}
            <span className="text-foreground font-medium">{session.name}</span>{" "}
            at {session.email}. Auth and OTP are live. The app shell, incidents
            and the live timeline arrive in the next builds.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {notes.map((note) => (
              <div
                key={note.title}
                className="border-border-soft bg-surface-2 rounded-md border p-4"
              >
                <note.icon aria-hidden="true" className="text-primary size-4" />
                <p className="mt-3 text-sm font-semibold">{note.title}</p>
                <p className="text-muted-foreground mt-1 text-xs leading-5">
                  {note.body}
                </p>
              </div>
            ))}
          </div>

          <p className="text-dim mt-8 font-mono text-[11px] tracking-[0.14em] uppercase">
            Role · {session.role}
          </p>
        </div>
      </main>
    </div>
  );
}
