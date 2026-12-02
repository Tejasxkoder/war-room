"use client";

import { ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

type Step = "credentials" | "code";
type Delivery = "preview" | "email";

type RequestResponse = {
  error?: string;
  ticketId?: string;
  email?: string;
  delivery?: Delivery;
  demoCode?: string;
  expiresAt?: string;
  ttlSeconds?: number;
};

type VerifyResponse = {
  error?: string;
  ok?: boolean;
};

function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return email;
  return `${name.slice(0, 1)}***@${domain}`;
}

export function SignInForm({ next }: { next: string }) {
  const router = useRouter();
  const codeRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("tejas@northwind.dev");
  const [password, setPassword] = useState("demo-room");
  const [ticketId, setTicketId] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<Delivery>("preview");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  async function requestCode(event?: React.FormEvent) {
    event?.preventDefault();
    setError(null);

    const trimmed = email.trim().toLowerCase();

    if (!trimmed) return setError("Enter your work email.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      return setError("That email does not look right.");
    }
    if (password.length < 4) {
      return setError("Password must be at least 4 characters.");
    }

    const firstStep = step === "credentials";
    if (firstStep) setBusy(true);
    else setResending(true);

    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, password }),
      });
      const data = (await response.json().catch(() => ({}))) as RequestResponse;

      if (!response.ok || !data.ticketId) {
        setError(data.error ?? "Could not send the code.");
        return;
      }

      setTicketId(data.ticketId);
      setSentTo(data.email ?? trimmed);
      setDelivery(data.delivery ?? "preview");
      setDemoCode(data.demoCode ?? null);
      setCode("");
      setStep("code");
    } catch {
      setError("Network error. Is the server running?");
    } finally {
      setBusy(false);
      setResending(false);
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the six digit code.");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, code }),
      });
      const data = (await response.json().catch(() => ({}))) as VerifyResponse;

      if (!response.ok) {
        setError(data.error ?? "Could not verify the code.");
        return;
      }

      router.replace(next);
      router.refresh();
    } catch {
      setError("Network error. Is the server running?");
    } finally {
      setBusy(false);
    }
  }

  function startOver() {
    setStep("credentials");
    setCode("");
    setDemoCode(null);
    setError(null);
  }

  return (
    <div className="w-full max-w-md">
      <span className="border-accent-line bg-accent-soft text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] tracking-[0.16em] uppercase">
        Preview
      </span>

      {step === "credentials" ? (
        <>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">
            Open the room.
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Sign in to the demo workspace. The account is pre filled, so you can
            be in an incident in one click.
          </p>

          <form className="mt-8 space-y-5" onSubmit={requestCode} noValidate>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">
                Work email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={error ? true : undefined}
                className="border-border-strong bg-background focus-visible:border-ring h-11 w-full rounded-md border px-3 text-sm transition-colors duration-200 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="border-border-strong bg-background focus-visible:border-ring h-11 w-full rounded-md border px-3 text-sm transition-colors duration-200 outline-none"
              />
              <p className="text-dim text-xs leading-5">
                Demo password is pre filled. Nothing is stored on a server you
                do not control.
              </p>
            </div>

            {error ? (
              <p className="text-destructive text-sm leading-5" role="alert">
                {error}
              </p>
            ) : null}

            <Button className="h-11 w-full" type="submit" disabled={busy}>
              {busy ? "Sending code..." : "Send sign in code"}
              <ArrowRight aria-hidden="true" />
            </Button>
          </form>
        </>
      ) : (
        <>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">
            Enter your code.
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            We sent a six digit code to{" "}
            <span className="text-foreground font-medium">
              {maskEmail(sentTo)}
            </span>
            . The code expires in five minutes and works once.
          </p>

          {demoCode ? (
            <div
              className="border-accent-line bg-accent-soft mt-6 rounded-md border px-4 py-3"
              role="status"
            >
              <p className="text-dim font-mono text-[11px] tracking-[0.16em] uppercase">
                Preview code
              </p>
              <p className="text-primary mt-1 font-mono text-2xl tracking-[0.4em]">
                {demoCode}
              </p>
              <p className="text-dim mt-1 text-xs leading-5">
                Preview builds show the code on screen instead of sending email.
              </p>
            </div>
          ) : (
            <p className="text-dim mt-6 text-xs leading-5">
              Check your inbox. Nothing else is needed.
            </p>
          )}

          <form className="mt-6 space-y-5" onSubmit={verifyCode} noValidate>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="code">
                Sign in code
              </label>
              <input
                ref={codeRef}
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                aria-invalid={error ? true : undefined}
                className="border-border-strong bg-background focus-visible:border-ring h-14 w-full rounded-md border px-3 text-center font-mono text-2xl tracking-[0.5em] transition-colors duration-200 outline-none"
              />
            </div>

            {error ? (
              <p className="text-destructive text-sm leading-5" role="alert">
                {error}
              </p>
            ) : null}

            <Button className="h-11 w-full" type="submit" disabled={busy}>
              {busy ? "Checking..." : "Enter the room"}
              <ArrowRight aria-hidden="true" />
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 transition-colors"
              onClick={() => requestCode()}
              disabled={resending}
            >
              <Check aria-hidden="true" className="size-4" />
              {resending ? "Sending..." : "Resend code"}
            </button>
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground underline-offset-4 transition-colors hover:underline"
              onClick={startOver}
            >
              Use a different account
            </button>
          </div>

          <p className="text-dim mt-6 font-mono text-[11px] tracking-[0.14em] uppercase">
            {delivery === "email" ? "Sent by email" : "Preview delivery"}
          </p>
        </>
      )}

      <p className="text-dim mt-10 text-xs leading-5">
        This is a portfolio demo. Sessions are signed cookies and reset when the
        secret rotates. Do not use a real password.
      </p>
    </div>
  );
}
