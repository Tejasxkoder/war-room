"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function SignOutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={signOut}
        disabled={busy}
        aria-label="Sign out"
        title="Sign out"
        className="text-muted-foreground hover:bg-surface-2 hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-transparent transition-colors disabled:opacity-50"
      >
        <LogOut aria-hidden="true" className="size-4" />
      </button>
    );
  }

  return (
    <Button variant="outline" onClick={signOut} disabled={busy}>
      <LogOut aria-hidden="true" />
      {busy ? "Signing out..." : "Sign out"}
    </Button>
  );
}
