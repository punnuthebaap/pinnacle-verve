import Link from "next/link";
import type { ReactNode } from "react";
import type { CategoryDetail } from "@/lib/api/client";
import type { ListingQuery } from "./data";
import { toggleFilter } from "./listing-params";

/**
 * Facet filters rendered as plain links (no client JS; nofollow to avoid crawling filter permutations).
 * The checkbox/radio glyph is decorative; selected state is announced via visually hidden text.
 * Price/stock use a GET form so they also work without JavaScript.
 */
export function FilterSidebar({ facets, query }: { facets: CategoryDetail["facets"]; query: ListingQuery }) {
  return (
    <aside aria-label="Filters" className="flex flex-col gap-4">
      <h2 className="font-display text-[22px] text-ink">Filter Archive</h2>
      {facets.map((facet) => {
        const single = facet.kind === "single";
        return (
          <Group key={facet.key} title={facet.label}>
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
                      {v.swatchHex && <span aria-hidden className="size-2.5 rounded-full ring-1 ring-line" style={{ backgroundColor: v.swatchHex }} />}
                      <span className="text-[11px] text-muted">({v.count})</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Group>
        );
      })}

      <Group title="Price & Availability">
        <form action={`/collections/${query.category}`} method="get" className="flex flex-col gap-3">
          {query.filter.map((f) => (
            <input key={f} type="hidden" name="filter" value={f} />
          ))}
          {query.sort && <input type="hidden" name="sort" value={query.sort} />}
          <div className="flex items-end gap-2">
            <PriceInput name="minPrice" label="Min ₹" value={query.minPrice} />
            <span className="pb-2 text-xs text-muted">to</span>
            <PriceInput name="maxPrice" label="Max ₹" value={query.maxPrice} />
          </div>
          <label className="flex items-center gap-2 text-xs text-body">
            <input type="checkbox" name="inStock" value="true" defaultChecked={query.inStock} className="size-3.5 accent-ink" />
            In stock only
          </label>
          <button type="submit" className="label-caps bg-ink py-2 text-canvas hover:bg-body">
            Apply
          </button>
        </form>
      </Group>

      <div className="flex flex-col gap-2 bg-ink p-4 text-mist">
        <p className="label-caps text-gold">Atelier Consultation</p>
        <p className="text-xs leading-[18px]">Unsure about sizing or wall weight loads? Send an image of your space to our Bangalore design studio.</p>
      </div>
    </aside>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group/facet bg-white shadow-chip">
      <summary className="flex cursor-pointer list-none items-center justify-between p-4 label-caps text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="text-sm leading-none transition-transform group-open/facet:rotate-180">
          ⌄
        </span>
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

function PriceInput({ name, label, value }: { name: string; label: string; value?: number }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-[10px] tracking-[0.05em] text-muted uppercase">{label}</span>
      <input
        type="number"
        name={name}
        min={0}
        step={500}
        inputMode="numeric"
        defaultValue={value}
        className="h-8 w-full border border-line-strong bg-white px-2 text-xs text-ink"
      />
    </label>
  );
}
