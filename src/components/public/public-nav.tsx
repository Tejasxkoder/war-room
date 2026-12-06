import Link from "next/link";

import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { key: "docs", label: "Docs", href: "/docs" },
  { key: "legal", label: "Legal", href: "/legal" },
] as const;

export function PublicNav({ active }: { active?: "docs" | "legal" }) {
  return (
    <nav aria-label="Public" className="flex items-center gap-1">
      {PUBLIC_NAV.map((item) => {
        const current = active === item.key;

        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3",
              current
                ? "bg-accent-soft text-primary"
                : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
