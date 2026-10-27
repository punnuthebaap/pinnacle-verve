import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { categoryExtras } from "@/content/site";
import { getCategory, getProducts, PAGE_SIZE } from "@/features/catalog/data";
import { FilterSidebar } from "@/features/catalog/FilterSidebar";
import { activeRefinements, listingHref, parseListing, toggleFilter } from "@/features/catalog/listing-params";
import { CustomCard, Guarantees, Interstitial } from "@/features/catalog/ListingEditorial";
import { formatPaise } from "@/lib/format";
import { Pagination } from "@/features/catalog/Pagination";
import { ProductCard } from "@/features/catalog/ProductCard";
import { SortSelect } from "@/features/catalog/SortSelect";
import { ListingSkeleton } from "./loading-skeleton";

export async function generateMetadata({ params, searchParams }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategory(slug);
  if (!category) return {};
  const filtered = Object.keys(sp).some((k) => k !== "page");
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/collections/${slug}` },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default function CollectionPage(props: PageProps<"/collections/[slug]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <Listing {...props} />
    </Suspense>
  );
}

async function Listing({ params, searchParams }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const query = parseListing(slug, await searchParams);
  const [category, list] = await Promise.all([getCategory(slug), getProducts(query)]);
  if (!category) notFound();

  const extras = categoryExtras[slug];
  const chipFacet = category.facets[0];
  const labels = new Map<string, string>(category.facets.flatMap((f) => f.values.map((v) => [`${f.key}:${v.value}`, v.label])));
  const refinements = activeRefinements(query, labels, (n) => formatPaise(n * 100));
  const clearAll = listingHref(query, { filter: [], minPrice: undefined, maxPrice: undefined, inStock: undefined, page: 1 });
  const firstPage = query.page === 1;
  const from = list.total === 0 ? 0 : (list.page - 1) * list.pageSize + 1;
  const to = Math.min(list.total, list.page * list.pageSize);

  return (
    <>
      <section className="bg-sand py-10">
        <div className="page-frame flex flex-col gap-4">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: extras?.breadcrumb ?? category.name }]} />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-3xl flex-col gap-1">
              {category.eyebrow && <p className="label-caps text-gold">{category.eyebrow}</p>}
              <h1 className="font-display text-h1 text-ink">{category.name}</h1>
              {category.description && <p className="max-w-2xl pt-1 text-sm leading-[1.375rem] text-body">{category.description}</p>}
            </div>
            {extras?.assurance && (
              <p className="flex items-center gap-3 rounded-pill bg-white px-4 py-2 label-caps tracking-[0.05em] text-ink shadow-chip">
                <Image src="/icons/shield-check.svg" alt="" width={18.333} height={17.5} />
                {extras.assurance}
              </p>
            )}
          </div>
          {chipFacet && (
            <ul className="flex gap-2 overflow-x-auto pt-2 pb-1" aria-label={`Quick ${chipFacet.label} filters`}>
              <li>
                <Chip href={listingHref({ ...query, filter: query.filter.filter((f) => !f.startsWith(`${chipFacet.key}:`)) }, { page: 1 })} active={!query.filter.some((f) => f.startsWith(`${chipFacet.key}:`))}>
                  All ({category.productCount})
                </Chip>
              </li>
              {chipFacet.values.map((v) => (
                <li key={v.value}>
                  <Chip href={toggleFilter(query, chipFacet.key, v.value)} active={query.filter.includes(`${chipFacet.key}:${v.value}`)}>
                    {v.label} ({v.count})
                  </Chip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="border-b border-line bg-canvas py-3 shadow-[0_4px_12px_-4px_rgb(45_42_38/0.03)]">
        <div className="page-frame flex flex-wrap items-center gap-3">
          {refinements.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="pr-1 label-caps text-muted">Active:</span>
              {refinements.map((r) => (
                <Link
                  key={r.key}
                  href={r.href}
                  rel="nofollow"
                  className="flex items-center gap-1 rounded-pill bg-stone px-3 py-1 text-xs font-medium tracking-[0.04em] text-ink hover:bg-line"
                  aria-label={`Remove filter ${r.label}`}
                >
                  {r.label}
                  <Image src="/icons/close-sm.svg" alt="" width={8.167} height={8.167} />
                </Link>
              ))}
              <Link href={clearAll} className="pl-2 label-caps text-gold underline underline-offset-2">
                Clear all
              </Link>
            </div>
          )}
          <div className="ml-auto flex items-center gap-4">
            <p className="text-xs text-muted" aria-live="polite">
              Showing <span className="text-ink">{from === to ? to : `${from}–${to}`}</span> of {list.total} designs
            </p>
            <SortSelect query={query} />
          </div>
        </div>
      </section>

      <div className="page-frame grid gap-8 py-12 lg:grid-cols-[calc(var(--spacing)*60)_1fr]">
        <div className="max-lg:hidden">
          <FilterSidebar facets={category.facets} query={query} />
        </div>
        <div className="flex flex-col gap-10">
          {list.items.length === 0 ? (
            <div className="flex flex-col items-start gap-3 bg-sand p-10">
              <p className="font-display text-h2 text-ink">No designs match these filters.</p>
              <Link href={clearAll} className="label-caps text-gold underline underline-offset-2">
                Clear all filters
              </Link>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.items.map((p, i) => (
                <Fragment key={p.id}>
                  {firstPage && extras?.interstitial && i === extras.interstitial.after && (
                    <li className="col-span-full">
                      <Interstitial block={extras.interstitial} />
                    </li>
                  )}
                  <li className="flex">
                    <ProductCard product={p} priority={i < 3} />
                  </li>
                </Fragment>
              ))}
              {firstPage && extras?.customCard && (
                <li>
                  <CustomCard card={extras.customCard} />
                </li>
              )}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted">
              Showing {list.items.length} of {list.total} designs in catalog
            </p>
            <Pagination query={query} total={list.total} pageSize={PAGE_SIZE} />
          </div>
        </div>
      </div>
      {extras && <Guarantees items={extras.guarantees} />}
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`block rounded-pill px-4 py-2 label-caps tracking-[0.05em] whitespace-nowrap ${active ? "bg-ink text-canvas" : "bg-white text-ink hover:bg-stone"}`}
    >
      {children}
    </Link>
  );
}
