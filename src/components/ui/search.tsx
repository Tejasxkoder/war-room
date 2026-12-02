import { Search as SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function Search({ className }: { className?: string }) {
  return (
    <form
      action="/incidents"
      method="get"
      role="search"
      className={cn("relative", className)}
    >
      <label htmlFor="global-search" className="sr-only">
        Search incidents
      </label>
      <SearchIcon
        aria-hidden="true"
        className="text-dim pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <input
        id="global-search"
        name="q"
        type="search"
        placeholder="Search incidents"
        autoComplete="off"
        className="border-border-strong bg-surface-2 text-foreground placeholder:text-muted-foreground focus-visible:border-ring h-9 w-full rounded-full border pr-3 pl-9 text-[13px] transition-colors duration-200 outline-none"
      />
    </form>
  );
}
