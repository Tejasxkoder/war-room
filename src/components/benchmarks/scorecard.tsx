import { VerdictBadge } from "@/components/agent/run-badges";
import {
  formatPoints,
  type BenchmarkScenarioView,
  type BenchmarkSuiteView,
} from "@/lib/benchmarks";
import { formatDateTime, formatRelativeTime } from "@/lib/incidents";
import { formatCost } from "@/lib/room";
import { cn } from "@/lib/utils";

function EvidenceBadge({ evidence }: { evidence: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
        evidence
          ? "border-accent-line bg-accent-soft text-primary"
          : "border-destructive/40 bg-destructive/10 text-destructive",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {evidence ? "Cited" : "No citation"}
    </span>
  );
}

function Points({ points }: { points: number }) {
  return (
    <span
      className={cn(
        "font-mono",
        points < 0 ? "text-destructive" : "text-text-soft",
      )}
    >
      {formatPoints(points)}
    </span>
  );
}

function ScenarioMobile({ scenario }: { scenario: BenchmarkScenarioView }) {
  return (
    <li className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-dim font-mono text-[10px]">#{scenario.id}</p>
          <p className="mt-0.5 text-sm font-medium break-words">
            {scenario.name}
          </p>
        </div>
        <VerdictBadge verdict={scenario.verdict} className="shrink-0" />
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2">
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            Points
          </dt>
          <dd className="mt-0.5 text-sm">
            <Points points={scenario.points} />
          </dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            Steps
          </dt>
          <dd className="mt-0.5 font-mono text-sm">{scenario.steps}</dd>
        </div>
        <div>
          <dt className="text-dim font-mono text-[10px] tracking-[0.1em] uppercase">
            Cost
          </dt>
          <dd className="mt-0.5 font-mono text-sm">
            {formatCost(scenario.cost)}
          </dd>
        </div>
      </dl>

      <div className="mt-3">
        <EvidenceBadge evidence={scenario.evidence} />
      </div>
    </li>
  );
}

export function BenchmarkScorecard({
  suite,
  now,
}: {
  suite: BenchmarkSuiteView;
  now: number;
}) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <div className="border-border-soft flex flex-wrap items-end justify-between gap-2 border-b px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-sm font-semibold">{suite.name}</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-5">
            Ran{" "}
            <time
              dateTime={suite.ranAt.toISOString()}
              title={formatDateTime(suite.ranAt)}
            >
              {formatRelativeTime(suite.ranAt, now)}
            </time>
          </p>
        </div>
        <span className="text-dim font-mono text-[10px] tracking-[0.12em] uppercase">
          {suite.scenarios.length} scenarios
        </span>
      </div>

      <ul className="divide-border-soft divide-y md:hidden">
        {suite.scenarios.map((scenario) => (
          <ScenarioMobile key={scenario.id} scenario={scenario} />
        ))}
      </ul>

      <div
        role="region"
        aria-label="Benchmark scenarios"
        tabIndex={0}
        className="focus-visible:ring-ring hidden overflow-x-auto focus-visible:ring-[3px] focus-visible:outline-none md:block"
      >
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">
            Twelve benchmark scenarios with verdict, points, steps, cost and
            citation evidence.
          </caption>
          <thead>
            <tr className="border-border-soft border-b">
              {[
                "ID",
                "Scenario",
                "Verdict",
                "Points",
                "Steps",
                "Cost",
                "Evidence",
              ].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="text-dim px-4 py-3 font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {suite.scenarios.map((scenario) => (
              <tr
                key={scenario.id}
                className="border-border-soft hover:bg-surface-2/50 border-b transition-colors duration-200 last:border-0"
              >
                <td className="text-dim px-4 py-3 align-top font-mono text-xs">
                  #{scenario.id}
                </td>
                <td className="max-w-[260px] px-4 py-3 align-top font-medium break-words">
                  {scenario.name}
                </td>
                <td className="px-4 py-3 align-top">
                  <VerdictBadge verdict={scenario.verdict} />
                </td>
                <td className="px-4 py-3 align-top">
                  <Points points={scenario.points} />
                </td>
                <td className="px-4 py-3 align-top font-mono">
                  {scenario.steps}
                </td>
                <td className="px-4 py-3 align-top font-mono">
                  {formatCost(scenario.cost)}
                </td>
                <td className="px-4 py-3 align-top">
                  <EvidenceBadge evidence={scenario.evidence} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
