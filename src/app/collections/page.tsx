import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCategories } from "@/features/catalog/data";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <section className="page-frame flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-1">
        <p className="label-caps text-gold">Architectural Curations</p>
        <h1 className="font-display text-h1 text-ink">Two Atelier Disciplines</h1>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse bg-sand" />}>
        <CategoryList />
      </Suspense>
    </section>
  );
}

async function CategoryList() {
  await connection(); // read at request time so builds don't depend on the API being up
  const categories = await getCategories();
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link href={`/collections/${c.slug}`} className="flex h-full flex-col gap-2 bg-sand p-8 hover:bg-stone">
            {c.eyebrow && <span className="label-caps text-gold">{c.eyebrow}</span>}
            <span className="font-display text-h2 text-ink">{c.name}</span>
            {c.description && <span className="text-sm leading-[1.375rem] text-body">{c.description}</span>}
            <span className="mt-2 label-caps text-ink">View {c.productCount} designs →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
