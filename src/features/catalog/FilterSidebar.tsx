import Link from "next/link";
import type { CategoryDetail } from "@/lib/api/client";
import type { ListingQuery } from "./data";
import { toggleFilter } from "./listing-params";

/**
 * Facet filters rendered as plain links (no client JS; nofollow to avoid crawling filter permutations).
 * The checkbox/radio glyph is decorative; selected state is announced via visually hidden text.
 */
export function FilterSidebar({ facets, query }: { facets: CategoryDetail["facets"]; query: ListingQuery }) {
  return (
    <aside aria-label="Filters" className="flex flex-col gap-4">
      <h2 className="font-display text-[22px] text-ink">Filter Archive</h2>
      {facets.map((facet) => {
        const single = facet.kind === "single";
        return (
          <section key={facet.key} className="bg-white p-4 shadow-chip" aria-labelledby={`facet-${facet.key}`}>
            <h3 id={`facet-${facet.key}`} className="mb-3 label-caps text-ink">
              {facet.label}
            </h3>
            <ul className="flex flex-col gap-1.5">
              {facet.values.map((v) => {
                const checked = query.filter.includes(`${facet.key}:${v.value}`);
                return (
                  <li key={v.value}>
                    <Link
                      href={toggleFilter(query, facet.key, v.value, single)}
                      rel="nofollow"
                      scroll={false}
                      className="group flex items-center gap-2 py-0.5 text-xs leading-5 text-body hover:text-ink"
                    >
                      <span
                        aria-hidden
                        className={`grid size-3.5 place-items-center border ${single ? "rounded-full" : ""} ${checked ? "border-ink bg-ink" : "border-line-strong bg-white"}`}
                      >
                        {checked && <span className={`size-1.5 bg-canvas ${single ? "rounded-full" : ""}`} />}
                      </span>
                      <span className="flex-1">
                        {v.label}
                        {checked && <span className="sr-only"> (selected, activate to remove)</span>}
                      </span>
                      {v.swatchHex && <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: v.swatchHex }} />}
                      <span className="text-[11px] text-muted">({v.count})</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <div className="flex flex-col gap-2 bg-ink p-4 text-mist">
        <p className="label-caps text-gold">Atelier Consultation</p>
        <p className="text-xs leading-[18px]">Unsure about sizing or wall weight loads? Send an image of your space to our Bangalore design studio.</p>
      </div>
    </aside>
  );
}
