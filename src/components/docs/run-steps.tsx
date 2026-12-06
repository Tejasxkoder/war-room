import type { DocsStep } from "@/lib/docs";

import { Prose } from "./prose";

export function RunSteps({ steps }: { steps: readonly DocsStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="border-border bg-card rounded-lg border p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="border-border-strong bg-surface-2 text-primary flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold sm:text-base">
                {step.title}
              </h3>
              <Prose
                text={step.body}
                className="text-muted-foreground mt-1 text-sm leading-6"
              />
              {step.command ? (
                <pre className="border-border-soft bg-surface-2 text-foreground mt-3 overflow-x-auto rounded-md border px-3 py-2.5 font-mono text-xs leading-5 whitespace-pre-wrap">
                  <code>{step.command}</code>
                </pre>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
