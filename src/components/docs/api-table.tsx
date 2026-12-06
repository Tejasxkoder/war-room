import type { DocsAuth, DocsRoute } from "@/lib/docs";
import { cn } from "@/lib/utils";

import { Prose } from "./prose";

const tableHeads = ["Method", "Route", "Access", "What it does", "Returns"];

function MethodBadge({ method }: { method: DocsRoute["method"] }) {
  return (
    <span
      className={cn(
        "inline-flex rounded border px-2 py-0.5 font-mono text-[10px] leading-5 font-semibold tracking-[0.14em] uppercase",
        method === "POST"
          ? "border-accent-line bg-accent-soft text-primary"
          : "border-border-strong bg-surface-2 text-foreground",
      )}
    >
      {method}
    </span>
  );
}

function AuthBadge({ auth }: { auth: DocsAuth }) {
  return (
    <span
      className={cn(
        "inline-flex rounded border px-2 py-0.5 font-mono text-[10px] leading-5 font-semibold tracking-[0.14em] uppercase",
        auth === "Session"
          ? "border-accent-line bg-accent-soft text-primary"
          : "border-border-strong bg-card text-dim",
      )}
    >
      {auth}
    </span>
  );
}

export function ApiTable({ routes }: { routes: readonly DocsRoute[] }) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <div className="hidden xl:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">War Room API routes</caption>
          <colgroup>
            <col className="w-[76px]" />
            <col className="w-[300px]" />
            <col className="w-[100px]" />
            <col />
            <col className="w-[224px]" />
          </colgroup>
          <thead className="bg-surface-2/40 border-border-soft border-b">
            <tr>
              {tableHeads.map((head) => (
                <th
                  key={head}
                  scope="col"
                  className="text-dim px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {routes.map((route) => (
              <tr
                key={`${route.method} ${route.path}`}
                className="border-border-soft hover:bg-surface-2/40 border-b transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] last:border-0"
              >
                <td className="px-4 py-3 align-top">
                  <MethodBadge method={route.method} />
                </td>
                <td className="px-4 py-3 align-top">
                  <code className="text-foreground font-mono text-xs break-words">
                    {route.path}
                  </code>
                </td>
                <td className="px-4 py-3 align-top">
                  <AuthBadge auth={route.auth} />
                </td>
                <td className="px-4 py-3 align-top">
                  <Prose
                    text={route.summary}
                    className="text-muted-foreground text-sm leading-5"
                  />
                </td>
                <td className="px-4 py-3 align-top">
                  <Prose
                    text={route.returns}
                    className="text-muted-foreground text-sm leading-5"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="War Room API routes" className="xl:hidden">
        {routes.map((route) => (
          <li
            key={`${route.method} ${route.path} card`}
            className="border-border-soft border-b p-4 last:border-0"
          >
            <div className="flex flex-wrap items-center gap-2">
              <MethodBadge method={route.method} />
              <AuthBadge auth={route.auth} />
            </div>
            <code className="text-foreground mt-3 block font-mono text-xs break-words">
              {route.path}
            </code>
            <Prose
              text={route.summary}
              className="text-muted-foreground mt-2 text-sm leading-5"
            />
            <Prose
              text={route.returns}
              className="text-dim mt-1 text-xs leading-5"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
