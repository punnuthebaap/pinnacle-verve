"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-24" role="alert">
      <p className="label-caps text-gold">Something went wrong</p>
      <h1 className="font-display text-h1 text-ink">We couldn&apos;t load this page.</h1>
      <p className="text-body text-sm">Please try again in a moment.</p>
      {/* Same digest as the server log line (src/instrumentation.ts), for support requests. */}
      {error.digest && <p className="text-2xs text-muted">Error reference {error.digest}</p>}
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
