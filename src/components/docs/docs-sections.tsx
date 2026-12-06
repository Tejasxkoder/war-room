import Link from "next/link";
import {
  CircleAlert,
  CircleMinus,
  Database,
  Gauge,
  KeyRound,
  MessageSquare,
  Radio,
  Send,
  Server,
  Timer,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DOCS_ENV,
  DOCS_ISSUES,
  DOCS_LIMITATIONS,
  DOCS_LIMITS,
  DOCS_POSTMAN,
  DOCS_ROUTES,
  DOCS_STEPS,
  type DocsLimitKey,
} from "@/lib/docs";
import { cn } from "@/lib/utils";

import { ApiTable } from "./api-table";
import { InlineCodeText, Prose } from "./prose";
import { RunSteps } from "./run-steps";

const LIMIT_ICONS: Record<DocsLimitKey, LucideIcon> = {
  session: KeyRound,
  otp: Timer,
  note: MessageSquare,
  stream: Radio,
  rate: Gauge,
  process: Server,
  retention: Database,
};

function SectionHeading({
  id,
  number,
  title,
  description,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="text-primary font-mono text-[11px] tracking-[0.18em]">
          {number}
        </span>
        <span className="bg-border-strong h-px w-8" aria-hidden="true" />
      </div>
      <h2
        id={`${id}-title`}
        className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        {title}
      </h2>
      <p className="text-muted-foreground mt-3 text-sm leading-6 sm:text-base">
        <InlineCodeText text={description} />
      </p>
    </div>
  );
}

export function DocsSections() {
  return (
    <div className="min-w-0 space-y-12 sm:space-y-16">
      <section
        id="quick-start"
        aria-labelledby="quick-start-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="quick-start"
          number="01"
          title="Quick start"
          description="Start from a clean checkout. The commands below match the scripts in `package.json` and the environment keys in `.env.example`."
        />
        <div className="mt-6">
          <RunSteps steps={DOCS_STEPS} />
        </div>
      </section>

      <section
        id="configuration"
        aria-labelledby="configuration-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="configuration"
          number="02"
          title="Configuration"
          description="The preview needs Postgres. Redis and Resend are optional, but they change how the OTP store and delivery work."
        />
        <dl className="border-border bg-card divide-border-soft mt-6 divide-y rounded-lg border">
          {DOCS_ENV.map((item) => (
            <div
              key={item.name}
              className="grid gap-2 p-4 sm:grid-cols-[minmax(0,180px)_110px_minmax(0,1fr)] sm:items-baseline sm:gap-4"
            >
              <dt>
                <code className="text-foreground font-mono text-xs break-all">
                  {item.name}
                </code>
              </dt>
              <dd>
                <span className="border-border-strong bg-surface-2 text-dim inline-flex rounded border px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  {item.required}
                </span>
              </dd>
              <dd>
                <Prose
                  text={item.body}
                  className="text-muted-foreground text-sm leading-5"
                />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        id="routes"
        aria-labelledby="routes-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="routes"
          number="03"
          title="API routes"
          description="Every route in the app, including the public ones the sign in flow needs. The session routes expect the `wr_session` cookie."
        />
        <div className="mt-6">
          <ApiTable routes={DOCS_ROUTES} />
        </div>
        <p className="text-dim mt-4 font-mono text-[11px] leading-5">
          All routes return JSON except the event stream. The stream sends
          server sent events and keeps the connection open.
        </p>
      </section>

      <section
        id="limits"
        aria-labelledby="limits-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="limits"
          number="04"
          title="Limits"
          description="The values below come from the current code. The warning cards are gaps you should close before a public deployment."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {DOCS_LIMITS.map((limit) => {
            const Icon = LIMIT_ICONS[limit.key];
            const warning = limit.tone === "warning";

            return (
              <div
                key={limit.key}
                className={cn(
                  "rounded-lg border p-4",
                  warning
                    ? "border-accent-line bg-accent-soft"
                    : "border-border bg-card",
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0",
                      warning ? "text-primary" : "text-dim",
                    )}
                  />
                  <h3 className="text-sm font-semibold">{limit.title}</h3>
                </div>
                <Prose
                  text={limit.body}
                  className="text-muted-foreground mt-2 text-sm leading-5"
                />
              </div>
            );
          })}
        </div>
      </section>

      <section
        id="troubleshooting"
        aria-labelledby="troubleshooting-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="troubleshooting"
          number="05"
          title="Troubleshooting"
          description="The failures this preview sees most often, and the check that gets you moving again."
        />
        <div className="border-border bg-card divide-border-soft mt-6 divide-y rounded-lg border">
          {DOCS_ISSUES.map((item) => (
            <div key={item.title} className="p-4">
              <div className="flex items-start gap-3">
                <CircleAlert
                  aria-hidden="true"
                  className="text-dim mt-0.5 size-4 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <Prose
                    text={item.body}
                    className="text-muted-foreground mt-1 text-sm leading-5"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="postman"
        aria-labelledby="postman-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="postman"
          number="06"
          title="Postman"
          description="The collection stays importable and covers the sign in flow plus the room routes."
        />
        <div className="border-border bg-card mt-6 rounded-lg border p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Send
              aria-hidden="true"
              className="text-primary mt-0.5 size-4 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold">{DOCS_POSTMAN.title}</h3>
              <Prose
                text={DOCS_POSTMAN.body}
                className="text-muted-foreground mt-2 text-sm leading-6"
              />
              <ol className="mt-4 space-y-2">
                {DOCS_POSTMAN.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-5">
                    <span className="text-dim font-mono text-[11px]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-muted-foreground">
                      <InlineCodeText text={step} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section
        id="not-in-preview"
        aria-labelledby="not-in-preview-title"
        className="scroll-mt-24"
      >
        <SectionHeading
          id="not-in-preview"
          number="07"
          title="Not in this preview"
          description="The line between a checkable demo and a production incident tool. These gaps are deliberate."
        />
        <div className="border-border bg-card mt-6 rounded-lg border p-5 sm:p-6">
          <h3 className="text-base font-semibold">
            What this preview does not do
          </h3>
          <ul className="mt-4 space-y-3">
            {DOCS_LIMITATIONS.map((item) => (
              <li key={item} className="flex gap-3">
                <CircleMinus
                  aria-hidden="true"
                  className="text-dim mt-1 size-4 shrink-0"
                />
                <Prose
                  text={item}
                  className="text-muted-foreground text-sm leading-6"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="border-border bg-card rounded-2xl border p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
        <div>
          <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
            Next
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Open the room or read the data note.
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            The preview is seeded. The legal page explains what is stored.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
          <Button asChild>
            <Link href="/sign-in?next=/overview">Open the live demo</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/legal">Read legal</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
