import Link from "next/link";

import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";
import { verdictMeta } from "@/lib/agent-runs";
import { LANDING_BENCHMARK } from "@/lib/landing";
import { cn } from "@/lib/utils";

const VERDICT_TONES: Record<string, string> = {
  correct: "border-accent-line bg-accent-soft text-primary",
  partial: "border-border-strong bg-surface-2 text-text-soft",
  wrong: "border-destructive/40 bg-destructive/10 text-destructive",
};

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="border-border-strong bg-surface-2 rounded-xl border p-4">
      <p className="text-dim font-mono text-xs tracking-[0.12em] uppercase">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-5">{hint}</p>
    </div>
  );
}

function Verdict({ verdict }: { verdict: string }) {
  const meta = verdictMeta(verdict);

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 font-mono text-xs tracking-[0.08em] uppercase",
        VERDICT_TONES[meta.tone] ?? VERDICT_TONES.partial,
      )}
    >
      {meta.label}
    </span>
  );
}

export function BenchmarkSection() {
  return (
    <section
      id="benchmark"
      aria-labelledby="benchmark-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <Reveal>
        <div className="border-border bg-card rounded-2xl border p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-primary font-mono text-xs tracking-[0.18em] uppercase">
                {LANDING_BENCHMARK.eyebrow}
              </p>
              <h2
                id="benchmark-title"
                className="mt-4 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
              >
                {LANDING_BENCHMARK.title}
              </h2>
              <p className="text-muted-foreground mt-4 text-base leading-6">
                {LANDING_BENCHMARK.body}
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <Metric
                  label="Exact accuracy"
                  value={LANDING_BENCHMARK.exactAccuracy}
                  hint={`${LANDING_BENCHMARK.correct} correct of ${LANDING_BENCHMARK.total}`}
                />
                <Metric
                  label="Weighted score"
                  value={LANDING_BENCHMARK.weightedScore}
                  hint="Correct 1, partial 0.5, wrong counts as negative 0.5"
                />
                <Metric
                  label="Cost per incident"
                  value={LANDING_BENCHMARK.costPerIncident}
                  hint={`Across ${LANDING_BENCHMARK.total} seeded incidents`}
                />
                <Metric
                  label="With a citation"
                  value={LANDING_BENCHMARK.evidence}
                  hint="Citation on the answer"
                />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-3">
                <p className="text-dim font-mono text-xs tracking-[0.14em] uppercase">
                  Seeded scenarios
                </p>
                <p className="text-dim font-mono text-xs">
                  {LANDING_BENCHMARK.correct} correct,{" "}
                  {LANDING_BENCHMARK.partial} partial, {LANDING_BENCHMARK.wrong}{" "}
                  wrong
                </p>
              </div>

              <ul className="mt-4 space-y-3">
                {LANDING_BENCHMARK.rows.map((row) => (
                  <li
                    key={row.id}
                    className="border-border-strong bg-surface-2 rounded-xl border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-dim font-mono text-xs">#{row.id}</p>
                        <p className="mt-1 text-sm font-medium break-words">
                          {row.name}
                        </p>
                      </div>
                      <Verdict verdict={row.verdict} />
                    </div>
                    <dl className="mt-3 flex flex-wrap gap-4 text-xs">
                      <div className="flex items-center gap-2">
                        <dt className="text-dim font-mono uppercase">Points</dt>
                        <dd className="font-mono">{row.points}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt className="text-dim font-mono uppercase">Cost</dt>
                        <dd className="font-mono">{row.cost}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt className="text-dim font-mono uppercase">
                          Evidence
                        </dt>
                        <dd className="font-mono">
                          {row.evidence ? "Cited" : "No citation"}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>

              <p className="text-muted-foreground mt-4 text-sm leading-6">
                {LANDING_BENCHMARK.note}
              </p>

              <div className="mt-6">
                <Button asChild variant="outline" size="sm">
                  <Link href="/sign-in?next=/benchmarks">
                    {LANDING_BENCHMARK.cta}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
