import { Check } from "lucide-react";

type SectionPlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
  build: string;
  points: string[];
  note?: string;
};

export function SectionPlaceholder({
  eyebrow,
  title,
  description,
  build,
  points,
  note,
}: SectionPlaceholderProps) {
  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
            {description}
          </p>
        </div>
        <span className="border-border-strong bg-card text-dim rounded-full border px-3 py-1 font-mono text-[11px] tracking-[0.14em] uppercase">
          {build}
        </span>
      </header>

      <div className="border-border-strong bg-card mt-8 rounded-lg border p-6 sm:p-8">
        <p className="text-dim font-mono text-[11px] tracking-[0.16em] uppercase">
          Not built yet
        </p>
        <p className="mt-3 text-lg font-semibold">This tab opens in {build}.</p>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
          The shell is live. The data for this tab lands in the next pushes, in
          the same order as the build log.
        </p>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {points.map((point) => (
            <li
              key={point}
              className="text-muted-foreground flex gap-2.5 text-sm"
            >
              <Check
                aria-hidden="true"
                className="text-primary mt-0.5 size-4 shrink-0"
              />
              <span className="leading-5">{point}</span>
            </li>
          ))}
        </ul>

        {note ? (
          <p className="border-border-soft text-text-soft mt-6 border-t pt-4 text-sm leading-6">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}
