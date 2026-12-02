"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import type { RefObject } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Search } from "@/components/ui/search";

type TopbarProps = {
  current: string;
  menuOpen: boolean;
  onOpenMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

export function Topbar({
  current,
  menuOpen,
  onOpenMenu,
  menuButtonRef,
}: TopbarProps) {
  return (
    <header className="bg-background/90 sticky top-0 z-40 flex h-[60px] shrink-0 items-center gap-2 border-b px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="app-sidebar-mobile"
        className="text-muted-foreground hover:bg-surface-2 hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors lg:hidden"
      >
        <Menu aria-hidden="true" className="size-4" />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex min-w-0 items-center gap-2 text-[13px]">
          <li className="text-dim hidden shrink-0 sm:block">Workspace</li>
          <li aria-hidden="true" className="text-dim hidden shrink-0 sm:block">
            /
          </li>
          <li className="truncate font-medium" aria-current="page">
            {current}
          </li>
        </ol>
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Search className="hidden w-[200px] md:block" />

        <Button asChild size="sm" className="hidden sm:inline-flex">
          <Link href="/incidents/inc_441">
            <span
              aria-hidden="true"
              className="bg-destructive size-1.5 rounded-full"
            />
            Live room
          </Link>
        </Button>

        <ThemeToggle />
        <SignOutButton compact />
      </div>
    </header>
  );
}
