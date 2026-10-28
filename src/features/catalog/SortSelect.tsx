"use client";

import { useRouter } from "next/navigation";
import type { ListingQuery } from "./data";
import { listingHref } from "./listing-params";

const OPTIONS: { value: NonNullable<ListingQuery["sort"]>; label: string }[] = [
  { value: "featured", label: "Featured Curation" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "newest", label: "Newest" },
];

export function SortSelect({ query }: { query: ListingQuery }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2">
      <span className="label-caps text-muted tracking-[0.05em]">Sort:</span>
      <select
        value={query.sort ?? "featured"}
        onChange={(e) => router.push(listingHref(query, { sort: e.target.value as ListingQuery["sort"], page: 1 }), { scroll: false })}
        className="text-ink shadow-chip min-h-[2rem] bg-white py-1 pr-7 pl-4 text-xs"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
