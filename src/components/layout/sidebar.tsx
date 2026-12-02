"use client";

import {
  Activity,
  ChartColumn,
  LayoutGrid,
  Server,
  Settings,
  Sparkles,
  TriangleExclamationPoint,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";

import { Wordmark } from "@/components/brand/logo";
import { NAV_SECTIONS, isNavActive, navItemsFor } from "@/lib/app-nav";
import { cn } from "@/lib/utils";

import { initialsOf, type ShellUser } from "./shell-user";

const ICONS: Record<string, LucideIcon> = {
  "/overview": LayoutGrid,
  "/incidents": TriangleExclamationPoint,
  "/incidents/inc_441": Activity,
  "/services": Server,
  "/agent-runs": Sparkles,
  "/benchmarks": ChartColumn,
  "/settings": Settings,
};

type SidebarProps = {
  user: ShellUser;
  onNavigate?: () => void;
  onClose?: () => void;
  closeRef?: RefObject<HTMLButtonElement | null>;
};

export function SidebarContent({
  user,
  onNavigate,
  onClose,
  closeRef,
}: SidebarProps) {
  const pathname = usePathname();
  const initials = initialsOf(user);

  return (
    <div className="flex h-full flex-col gap-5 px-3 py-4">
      <div className="flex items-center justify-between gap-2 px-2">
        <Link
          href="/overview"
          aria-label="War Room overview"
          onClick={onNavigate}
          className="focus-visible:ring-ring rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
        >
          <Wordmark subtitle={user.org || "Incident room"} />
        </Link>
        {onClose ? (
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-muted-foreground hover:bg-surface-2 hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Workspace">
        {NAV_SECTIONS.map((section) => (
          <div key={section}>
            <p className="text-dim px-2 pt-4 pb-1.5 font-mono text-[10px] tracking-[0.16em] uppercase">
              {section}
            </p>
            <ul className="flex flex-col gap-0.5">
              {navItemsFor(section).map((item) => {
                const Icon = ICONS[item.href] ?? LayoutGrid;
                const active = isNavActive(item, pathname);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-200",
                        active
                          ? "bg-accent-soft text-primary"
                          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="border-border-strong bg-card rounded-xl border p-3">
          <p className="text-dim font-mono text-[10px] tracking-[0.16em] uppercase">
            On call
          </p>
          <p className="mt-1.5 truncate text-sm font-semibold">{user.name}</p>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {user.role}
            {user.org ? ` at ${user.org}` : ""}
          </p>
        </div>

        <Link
          href="/settings"
          onClick={onNavigate}
          className="hover:bg-surface-2 focus-visible:ring-ring flex items-center gap-2.5 rounded-lg p-2 transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
        >
          <span className="border-accent-line bg-accent-soft text-primary inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {user.name}
            </span>
            <span className="text-dim block truncate text-xs">
              {user.email}
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
