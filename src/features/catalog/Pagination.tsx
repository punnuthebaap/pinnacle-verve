import Image from "next/image";
import Link from "next/link";
import type { ListingQuery } from "./data";
import { listingHref } from "./listing-params";

export function Pagination({ query, total, pageSize }: { query: ListingQuery; total: number; pageSize: number }) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const cell = "grid size-[2rem] place-items-center text-xs";
  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      {query.page > 1 && (
        <Link href={listingHref(query, { page: query.page - 1 })} aria-label="Previous page" className={`${cell} bg-sand`}>
          <Image src="/icons/chevron-left.svg" alt="" width={5.55} height={9} />
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) =>
        p === query.page ? (
          <span key={p} aria-current="page" className={`${cell} bg-ink text-canvas`}>
            {p}
          </span>
        ) : (
          <Link key={p} href={listingHref(query, { page: p })} className={`${cell} bg-white text-ink shadow-chip hover:bg-sand`}>
            {p}
          </Link>
        ),
      )}
      {query.page < pages && (
        <Link href={listingHref(query, { page: query.page + 1 })} aria-label="Next page" className={`${cell} bg-white shadow-chip`}>
          <Image src="/icons/chevron-right.svg" alt="" width={5.55} height={9} />
        </Link>
      )}
    </nav>
  );
}
