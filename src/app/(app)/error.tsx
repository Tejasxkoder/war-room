"use client";

import { Button } from "@/components/ui/button";

export default function AppError() {
  return (
    <div className="border-border bg-card rounded-lg border p-10 text-center">
      <p className="text-primary font-mono text-[11px] tracking-[0.18em] uppercase">
        Data connection
      </p>
      <h1 className="mt-2 text-xl font-semibold">
        The room lost its data connection
      </h1>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm leading-6">
        The page could not load data from the database. Try again, or check the
        health endpoint.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => window.location.reload()}>
          Try again
        </Button>
        <Button asChild variant="outline">
          <a href="/api/health">Health check</a>
        </Button>
      </div>
    </div>
  );
}
