import { cn } from "@/lib/utils";

export function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);

  return (
    <>
      {parts.map((part, index) =>
        part.length > 1 && part.startsWith("`") && part.endsWith("`") ? (
          <code
            key={index}
            className="bg-surface-2 text-foreground rounded px-1.5 py-0.5 font-mono text-[0.85em] break-words"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function Prose({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <p className={cn("text-sm leading-6", className)}>
      <InlineCodeText text={text} />
    </p>
  );
}
