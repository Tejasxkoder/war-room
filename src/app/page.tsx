import Link from "next/link";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <p className="text-amber font-mono text-xs tracking-[0.22em] uppercase">
          Build 01
        </p>
        <h1 className="text-paper mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">
          War Room
        </h1>
        <p className="text-muted mt-5 text-base leading-7">
          The Next.js foundation is running. The health check is live.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/api/health"
            className="bg-amber text-ink focus-visible:outline-amber inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Open health check
          </Link>
          <span className="text-muted font-mono text-xs">GET /api/health</span>
        </div>
      </div>
    </main>
  );
}
