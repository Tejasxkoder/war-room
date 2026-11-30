import { cn } from "@/lib/utils";

type MarkProps = {
  className?: string;
  title?: string;
};

export function Logo({ className, title }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("block", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M11 18L22 46L32 27L42 46L53 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="27" r="7" fill="#F2A649" />
      <circle cx="32" cy="27" r="2.5" fill="#1A1200" />
    </svg>
  );
}

export function AppIcon({ className, title = "War Room" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("block", className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect width="64" height="64" rx="14" fill="#F2A649" />
      <path
        d="M11 18L22 46L32 27L42 46L53 18"
        fill="none"
        stroke="#1A1200"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type WordmarkProps = {
  className?: string;
  markClassName?: string;
  subtitle?: string;
};

export function Wordmark({
  className,
  markClassName,
  subtitle,
}: WordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Logo className={cn("size-6", markClassName)} />
      <span className="flex flex-col">
        <span className="text-base leading-6 font-semibold tracking-tight">
          War Room
        </span>
        {subtitle ? (
          <span className="text-dim font-mono text-xs leading-4 tracking-[0.14em] uppercase">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
