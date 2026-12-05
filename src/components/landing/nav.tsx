"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import { Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { LANDING_NAV } from "@/lib/landing";
import { cn } from "@/lib/utils";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function MenuGlyph({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block size-4">
      <span
        className={cn(
          "absolute left-1/2 h-px w-4 -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "rotate-45" : "-translate-y-1",
        )}
      />
      <span
        className={cn(
          "absolute left-1/2 h-px w-4 -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "-rotate-45" : "translate-y-1",
        )}
      />
    </span>
  );
}

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      menuButton?.focus();
    };
  }, [open]);

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;

    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((element) => !element.hasAttribute("disabled"));

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <header className="fixed inset-x-4 top-4 z-50 flex justify-center md:inset-x-0">
        <nav
          aria-label="Primary"
          className="border-border-strong bg-background/75 flex w-full max-w-3xl items-center gap-1 rounded-full border px-2 py-2 shadow-lg backdrop-blur-xl md:w-auto"
        >
          <Link
            href="/"
            aria-label="War Room home"
            aria-current="page"
            className="focus-visible:ring-ring hover:bg-surface-2 rounded-full px-2 py-1.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-[3px] focus-visible:outline-none"
          >
            <Wordmark />
          </Link>

          <div className="ml-2 hidden items-center gap-1 md:flex">
            {LANDING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:bg-surface-2 hover:text-foreground rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <ThemeToggle />
            <Button
              asChild
              size="sm"
              className="hidden rounded-full md:inline-flex"
            >
              <Link href="/sign-in?next=/overview">Open demo</Link>
            </Button>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="landing-menu"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
              className="focus-visible:ring-ring hover:bg-surface-2 inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-[3px] focus-visible:outline-none md:hidden"
            >
              <MenuGlyph open={false} />
            </button>
          </div>
        </nav>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="bg-scrim absolute inset-0 backdrop-blur-sm"
          />
          <aside
            ref={panelRef}
            id="landing-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={handlePanelKeyDown}
            className="bg-background/95 absolute inset-0 flex flex-col overflow-y-auto px-6 pt-4 pb-8 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <Wordmark />
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="focus-visible:ring-ring hover:bg-surface-2 inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-[3px] focus-visible:outline-none"
              >
                <MenuGlyph open />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-12 flex flex-col gap-2">
              {LANDING_NAV.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className="menu-link hover:bg-surface-2 rounded-lg px-4 py-4 text-2xl font-semibold tracking-tight transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-4 pt-12">
              <Button asChild size="lg" className="w-full">
                <Link
                  href="/sign-in?next=/overview"
                  onClick={() => setOpen(false)}
                >
                  Open the live demo
                </Link>
              </Button>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground text-sm">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
