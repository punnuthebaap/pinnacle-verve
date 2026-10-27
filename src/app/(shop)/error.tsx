"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-24" role="alert">
      <p className="label-caps text-gold">Something went wrong</p>
      <h1 className="font-display text-h1 text-ink">We couldn&apos;t load this page.</h1>
      <p className="text-sm text-body">Please try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
