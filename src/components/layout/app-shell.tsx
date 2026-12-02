"use client";

import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

import { navLabel } from "@/lib/app-nav";

import { SidebarContent } from "./sidebar";
import type { ShellUser } from "./shell-user";
import { Topbar } from "./topbar";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AppShell({
  user,
  children,
}: {
  user: ShellUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const current = navLabel(pathname);

  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const menuButton = menuButtonRef.current;
    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);

      // Return focus to the menu button that opened the drawer.
      menuButton?.focus();
    };
  }, [open]);

  function trapTab(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;

    const nodes = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((node) => node.offsetParent !== null);

    if (nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <a
        href="#main"
        className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside
          className="bg-background hidden border-r lg:block"
          aria-label="Primary"
        >
          <div className="sticky top-0 h-dvh">
            <SidebarContent user={user} />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <Topbar
            current={current}
            menuOpen={open}
            onOpenMenu={() => setOpen(true)}
            menuButtonRef={menuButtonRef}
          />

          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
          >
            {children}
          </main>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55"
          />
          <aside
            ref={panelRef}
            id="app-sidebar-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={trapTab}
            className="bg-background absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r shadow-2xl"
          >
            <SidebarContent
              user={user}
              onClose={() => setOpen(false)}
              closeRef={closeButtonRef}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
