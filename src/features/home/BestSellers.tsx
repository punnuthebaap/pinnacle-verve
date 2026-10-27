import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { bestSellers } from "@/content/home";
import { ProductCard } from "@/features/catalog/ProductCard";
import { BestSellerTabs } from "./BestSellerTabs";
import { getBestSellers } from "./data";

export function BestSellers() {
  return (
    <section className="py-24" aria-labelledby="best-title">
      <div className="page-frame flex flex-col gap-10">
        <div className="flex flex-col gap-1">
          <p className="label-caps text-gold">{bestSellers.eyebrow}</p>
          <h2 id="best-title" className="max-w-xs font-display text-h1 text-ink">
            {bestSellers.title}
          </h2>
        </div>
        <Suspense fallback={<div className="grid h-96 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="animate-pulse bg-sand" />)}</div>}>
          <Panels />
        </Suspense>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-sand px-6 py-4">
          <p className="text-xs text-muted">
            <span className="block font-display text-base text-ink">{bestSellers.transit.title}</span>
            {bestSellers.transit.body}
          </p>
          <Link href={bestSellers.transit.link.href} className="label-caps text-ink underline underline-offset-4">
            {bestSellers.transit.link.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

async function Panels() {
  await connection();
  const lists = await getBestSellers();
  return (
    <BestSellerTabs
      tabs={lists.map((l) => ({
        key: l.key,
        label: l.label,
        panel: (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {l.items.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        ),
      }))}
    />
  );
}
