import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Stars } from "@/components/ui/Stars";
import type { Schemas } from "@/lib/api/client";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "long", year: "numeric" });

export function Reviews({ page }: { page: Schemas["ReviewPage"] }) {
  const { summary } = page;
  if (summary.ratingCount === 0) return null;
  return (
    <section className="py-20" aria-labelledby="reviews-title">
      <div className="page-frame grid gap-6 lg:grid-cols-[calc(var(--spacing)*70)_1fr]">
        <div className="flex h-fit flex-col gap-3 rounded-card bg-white p-6 shadow-card">
          <p className="label-caps text-gold">Collector Evaluation</p>
          <h2 id="reviews-title" className="sr-only">
            Reviews
          </h2>
          <p className="flex items-baseline gap-2">
            <span className="font-display text-5xl text-ink">{summary.ratingAvg.toFixed(1)}</span>
            <span className="text-sm text-muted">out of 5.0</span>
          </p>
          <p className="flex items-center gap-2">
            <Stars rating={summary.ratingAvg} />
            <span className="label-caps tracking-[0.05em] text-ink">{summary.ratingCount} verified ratings</span>
          </p>
          <ul className="flex flex-col gap-1.5 pt-2">
            {summary.distribution.map((d) => {
              const pct = Math.round((d.count / summary.ratingCount) * 100);
              return (
                <li key={d.stars} className="grid grid-cols-[calc(var(--spacing)*12)_1fr_calc(var(--spacing)*8)] items-center gap-2 text-xs text-body">
                  <span>{d.stars} Stars</span>
                  <span className="h-1.5 rounded-full bg-sand" aria-hidden>
                    <span className="block h-1.5 rounded-full bg-ink" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="text-right text-muted">
                    {pct}%<span className="sr-only"> of ratings are {d.stars} stars</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {/* Review submission needs accounts / verified purchase (M5). */}
          <Link href="/account" className={buttonClass({ variant: "quiet", className: "mt-2 w-full" })}>
            Write collector review
          </Link>
        </div>

        <ul className="flex flex-col gap-4">
          {page.items.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-card bg-white p-6 shadow-chip">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="grid size-9 place-items-center rounded-full bg-sand text-xs font-semibold text-bronze">
                    {r.authorName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <p className="text-base font-medium text-ink">{r.authorName}</p>
                    <p className="text-2xs text-muted">
                      {r.authorMeta}
                      {r.verified && " • Verified Buyer"}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-2">
                  <Stars rating={r.rating} />
                  <span className="sr-only">Rated {r.rating} out of 5</span>
                </span>
              </div>
              <p className="text-sm leading-[1.375rem] text-body">“{r.body}”</p>
              <p className="text-2xs text-muted">
                Verified on {dateFmt.format(new Date(r.createdAt))}
                {r.variantLabel && ` • Finished in ${r.variantLabel}`}
              </p>
            </li>
          ))}
          {page.total > page.items.length && <li className="text-xs text-muted">Showing {page.items.length} of {page.total} written reviews.</li>}
        </ul>
      </div>
    </section>
  );
}
