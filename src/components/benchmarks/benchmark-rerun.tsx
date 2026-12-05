"use client";

import { RotateCcw } from "lucide-react";
import { useActionState } from "react";

import { replayBenchmark } from "@/app/actions/benchmarks";
import { Button } from "@/components/ui/button";
import {
  INITIAL_BENCHMARK_RERUN_STATE,
  type BenchmarkRerunState,
} from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

export function BenchmarkRerun() {
  const [state, formAction, pending] = useActionState<
    BenchmarkRerunState,
    FormData
  >(replayBenchmark, INITIAL_BENCHMARK_RERUN_STATE);

  return (
    <form
      action={formAction}
      className="flex max-w-xs flex-col items-start gap-2"
    >
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        <RotateCcw
          aria-hidden="true"
          className={pending ? "animate-spin" : undefined}
        />
        {pending ? "Replaying" : "Replay suite"}
      </Button>
      <p
        aria-live="polite"
        className={cn(
          "text-xs leading-5",
          state.status === "error"
            ? "text-destructive"
            : state.status === "success"
              ? "text-primary"
              : "text-dim",
        )}
      >
        {state.message}
      </p>
    </form>
  );
}
