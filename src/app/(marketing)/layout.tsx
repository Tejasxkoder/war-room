import type { ReactNode } from "react";

import { LandingNav } from "@/components/landing/nav";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground min-h-dvh">
      <a
        href="#main"
        className="focus:bg-card focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:ring-[3px] focus:outline-none"
      >
        Skip to content
      </a>
      <LandingNav />
      {children}
    </div>
  );
}
