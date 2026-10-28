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
        <div className="rounded-card shadow-card flex h-fit flex-col gap-3 bg-white p-6">
          <p className="label-caps text-gold">Collector Evaluation</p>
          <h2 id="reviews-title" className="sr-only">
            Reviews
          </h2>
          <p className="flex items-baseline gap-2">
            <span className="font-display text-ink text-5xl">{summary.ratingAvg.toFixed(1)}</span>
            <span className="text-muted text-sm">out of 5.0</span>
          </p>
          <p className="flex items-center gap-2">
            <Stars rating={summary.ratingAvg} />
            <span className="label-caps text-ink tracking-[0.05em]">{summary.ratingCount} verified ratings</span>
          </p>
          <ul className="flex flex-col gap-1.5 pt-2">
            {summary.distribution.map((d) => {
              const pct = Math.round((d.count / summary.ratingCount) * 100);
              return (
                <li key={d.stars} className="text-body grid grid-cols-[calc(var(--spacing)*12)_1fr_calc(var(--spacing)*8)] items-center gap-2 text-xs">
                  <span>{d.stars} Stars</span>
                  <span className="bg-sand h-1.5 rounded-full" aria-hidden>
                    <span className="bg-ink block h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="text-muted text-right">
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
            <li key={r.id} className="rounded-card shadow-chip flex flex-col gap-3 bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="bg-sand text-bronze grid size-9 place-items-center rounded-full text-xs font-semibold">
                    {r.authorName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <p className="text-ink text-base font-medium">{r.authorName}</p>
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
              <p className="text-body text-sm leading-[1.375rem]">“{r.body}”</p>
              <p className="text-2xs text-muted">
                Verified on {dateFmt.format(new Date(r.createdAt))}
                {r.variantLabel && ` • Finished in ${r.variantLabel}`}
              </p>
            </li>
          ))}
          {page.total > page.items.length && (
            <li className="text-muted text-xs">
              Showing {page.items.length} of {page.total} written reviews.
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
