import type { ListingQuery } from "./data";

const SORTS = ["featured", "price_asc", "price_desc", "rating", "newest"] as const;
const FILTER_RE = /^[a-z0-9-]{1,40}:[a-z0-9-]{1,60}$/;

type Search = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** Parses and sanitises listing URL params so invalid input degrades to defaults instead of a 400. */
export function parseListing(category: string, sp: Search): ListingQuery {
  const sort = list(sp.sort)[0];
  const page = Number.parseInt(list(sp.page)[0] ?? "1", 10);
  const num = (v: string | undefined) => {
    const n = Number.parseInt(v ?? "", 10);
    return Number.isFinite(n) && n >= 0 && n <= 10_000_000 ? n : undefined;
  };
  return {
    category,
    filter: [...new Set(list(sp.filter).filter((f) => FILTER_RE.test(f)))].slice(0, 20).sort(),
    sort: (SORTS as readonly string[]).includes(sort ?? "") ? (sort as ListingQuery["sort"]) : undefined,
    page: Number.isFinite(page) && page >= 1 && page <= 1000 ? page : 1,
    minPrice: num(list(sp.minPrice)[0]),
    maxPrice: num(list(sp.maxPrice)[0]),
    inStock: list(sp.inStock)[0] === "true" || undefined,
  };
}

/** Builds a listing URL; omits defaults so URLs stay short and canonical. */
export function listingHref(q: ListingQuery, patch: Partial<ListingQuery> = {}): string {
  const next = { ...q, ...patch };
  const p = new URLSearchParams();
  for (const f of next.filter) p.append("filter", f);
  if (next.sort && next.sort !== "featured") p.set("sort", next.sort);
  if (next.minPrice !== undefined) p.set("minPrice", String(next.minPrice));
  if (next.maxPrice !== undefined) p.set("maxPrice", String(next.maxPrice));
  if (next.inStock) p.set("inStock", "true");
  if (next.page > 1) p.set("page", String(next.page));
  const s = p.toString();
  return `/collections/${next.category}${s ? `?${s}` : ""}`;
}

/** Removable chips for every active refinement (facets, price, stock), each linking to the URL without it. */
export function activeRefinements(q: ListingQuery, labels: Map<string, string>, rupees: (n: number) => string) {
  const out: { key: string; label: string; href: string }[] = q.filter.map((f) => {
    const [key, value] = f.split(":");
    return { key: f, label: labels.get(f) ?? value, href: toggleFilter(q, key, value) };
  });
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    const label =
      q.minPrice !== undefined && q.maxPrice !== undefined
        ? `${rupees(q.minPrice)} – ${rupees(q.maxPrice)}`
        : q.maxPrice !== undefined
          ? `Under ${rupees(q.maxPrice)}`
          : `Over ${rupees(q.minPrice!)}`;
    out.push({ key: "price", label, href: listingHref(q, { minPrice: undefined, maxPrice: undefined, page: 1 }) });
  }
  if (q.inStock) out.push({ key: "stock", label: "In Stock", href: listingHref(q, { inStock: undefined, page: 1 }) });
  return out;
}

export function toggleFilter(q: ListingQuery, key: string, value: string, single = false): string {
  const token = `${key}:${value}`;
  const has = q.filter.includes(token);
  const rest = q.filter.filter((f) => (single ? !f.startsWith(`${key}:`) : f !== token));
  return listingHref(q, { filter: has ? rest : [...rest, token].sort(), page: 1 });
}
