import { Check, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/incidents";
import {
  approvalStatusMeta,
  type RoomApprovalTone,
  type RoomApprovalView,
} from "@/lib/room";
import { cn } from "@/lib/utils";

const TONE: Record<RoomApprovalTone, string> = {
  pending: "border-accent-line bg-accent-soft text-primary",
  approved: "border-accent-line bg-accent-soft text-primary",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function ApprovalPanel({
  approval,
  pending,
  error,
  onDecide,
}: {
  approval: RoomApprovalView | null;
  pending: boolean;
  error: string;
  onDecide: (decision: "approved" | "rejected") => void;
}) {
  const meta = approval ? approvalStatusMeta(approval.status) : null;

  return (
    <section
      aria-labelledby="approval-title"
      className="border-border bg-card rounded-lg border p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden="true" className="text-primary size-4" />
          <h2 id="approval-title" className="text-sm font-semibold">
            Human approval
          </h2>
        </div>
        {meta ? (
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase",
              TONE[meta.tone],
            )}
          >
            {meta.label}
          </span>
        ) : null}
      </div>

      {approval ? (
        <>
          <p className="mt-4 text-base font-semibold">{approval.action}</p>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            {approval.detail}
          </p>
          <p className="text-dim mt-3 text-[10px] tracking-[0.08em] uppercase">
            Requested by {approval.requestedBy} on{" "}
            <time dateTime={approval.requestedAt}>
              {formatDateTime(new Date(approval.requestedAt))}
            </time>
          </p>

          {approval.status === "pending" ? (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button
                type="button"
                disabled={pending}
                aria-busy={pending}
                aria-label={`Approve ${approval.action}`}
                onClick={() => onDecide("approved")}
              >
                <Check aria-hidden="true" />
                Approve
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                aria-busy={pending}
                aria-label={`Reject ${approval.action}`}
                onClick={() => onDecide("rejected")}
              >
                <X aria-hidden="true" />
                Reject
              </Button>
            </div>
          ) : (
            <div className="border-border-soft bg-surface-2 mt-4 rounded-md border p-3">
              <p className="text-sm font-medium">
                {approval.status === "approved" ? "Approved" : "Rejected"}
                {approval.decidedBy ? ` by ${approval.decidedBy}` : ""}
              </p>
              {approval.decidedAt ? (
                <p className="text-dim mt-1 text-xs">
                  <time dateTime={approval.decidedAt}>
                    {formatDateTime(new Date(approval.decidedAt))}
                  </time>
                </p>
              ) : null}
            </div>
          )}

          <p className="text-dim mt-3 text-[11px] leading-5">
            This preview records the decision. It does not run remediation.
          </p>

          {error ? (
            <p role="alert" className="text-destructive mt-2 text-xs">
              {error}
            </p>
          ) : null}
        </>
      ) : (
        <p className="text-muted-foreground mt-4 text-sm leading-6">
          No approval is waiting. The agent has not asked for a change on this
          incident.
        </p>
      )}
    </section>
  );
}
