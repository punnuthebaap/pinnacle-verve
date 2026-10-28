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
      <h2 className="font-display text-h3 text-ink">Filter Archive</h2>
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
                      className="group text-body hover:text-ink flex items-center gap-2 py-0.5 text-xs leading-5"
                    >
                      <span
                        aria-hidden
                        className={`grid size-3.5 place-items-center border ${single ? "rounded-full" : ""} ${checked ? "border-ink bg-ink" : "border-line-strong bg-white"}`}
                      >
                        {checked && <span className={`bg-canvas size-1.5 ${single ? "rounded-full" : ""}`} />}
                      </span>
                      <span className="flex-1">
                        {v.label}
                        {checked && <span className="sr-only"> (selected, activate to remove)</span>}
                      </span>
                      {v.swatchHex && <span aria-hidden className="ring-line size-2.5 rounded-full ring-1" style={{ backgroundColor: v.swatchHex }} />}
                      <span className="text-2xs text-muted">({v.count})</span>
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
            <span className="text-muted pb-2 text-xs">to</span>
            <PriceInput name="maxPrice" label="Max ₹" value={query.maxPrice} />
          </div>
          <label className="text-body flex items-center gap-2 text-xs">
            <input type="checkbox" name="inStock" value="true" defaultChecked={query.inStock} className="accent-ink size-3.5" />
            In stock only
          </label>
          <button type="submit" className="label-caps bg-ink text-canvas hover:bg-body py-2">
            Apply
          </button>
        </form>
      </Group>

      <div className="bg-ink text-mist flex flex-col gap-2 p-4">
        <p className="label-caps text-gold">Atelier Consultation</p>
        <p className="text-xs leading-[1.125rem]">Unsure about sizing or wall weight loads? Send an image of your space to our Bangalore design studio.</p>
      </div>
    </aside>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group/facet shadow-chip bg-white">
      <summary className="label-caps text-ink flex cursor-pointer list-none items-center justify-between p-4 [&::-webkit-details-marker]:hidden">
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
      <span className="text-3xs text-muted tracking-[0.05em] uppercase">{label}</span>
      <input
        type="number"
        name={name}
        min={0}
        step={500}
        inputMode="numeric"
        defaultValue={value}
        className="border-line-strong text-ink h-[2rem] w-full border bg-white px-2 text-xs"
      />
    </label>
  );
}
