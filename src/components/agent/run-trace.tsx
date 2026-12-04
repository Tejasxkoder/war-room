import { Wrench } from "lucide-react";

import { formatStepLatency, type AgentStepView } from "@/lib/agent-runs";
import { cn } from "@/lib/utils";

export function RunTrace({ steps }: { steps: AgentStepView[] }) {
  if (steps.length === 0) {
    return (
      <p className="text-muted-foreground text-sm leading-6">
        No tool steps were recorded for this run.
      </p>
    );
  }

  return (
    <ol aria-label="Tool trace">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;

        return (
          <li
            key={step.n}
            className={cn("relative flex gap-3 sm:gap-4", isLast ? "" : "pb-4")}
          >
            <div className="relative flex w-7 shrink-0 justify-center">
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className="bg-border-soft absolute top-7 bottom-0 w-px"
                />
              )}
              <span className="border-accent-line bg-accent-soft text-primary relative z-10 inline-flex size-7 items-center justify-center rounded-full border font-mono text-[11px]">
                {step.n}
              </span>
            </div>

            <article className="border-border-soft bg-surface-2/40 min-w-0 flex-1 rounded-md border px-3 py-3 sm:px-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Wrench
                    aria-hidden="true"
                    className="text-dim size-3.5 shrink-0"
                  />
                  <h3 className="min-w-0 font-mono text-xs break-all">
                    {step.tool}
                  </h3>
                </div>
                <span className="text-dim shrink-0 font-mono text-[10px]">
                  {formatStepLatency(step.ms)}
                </span>
              </div>
              <p className="text-text-soft mt-2 text-sm leading-6 break-words">
                {step.summary}
              </p>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
