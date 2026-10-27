import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Rating } from "@/components/ui/Rating";
import { categoryExtras } from "@/content/site";
import { getProduct, getRelated, getReviews } from "@/features/catalog/data";
import { CareGrid } from "@/features/product/CareGrid";
import { PairsWellWith } from "@/features/product/PairsWellWith";
import { ProductGallery } from "@/features/product/ProductGallery";
import { PurchasePanel } from "@/features/product/PurchasePanel";
import { Reviews } from "@/features/product/Reviews";
import { SpecSheet } from "@/features/product/SpecSheet";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description || p.subtitle,
    alternates: { canonical: `/products/${slug}` },
    openGraph: { images: p.image.url ? [p.image.url] : [] },
  };
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div className="page-frame grid gap-12 py-10 lg:grid-cols-2" aria-busy="true"><div className="aspect-[4/5] animate-pulse bg-sand" /><div className="h-96 animate-pulse bg-sand" /></div>}>
      <ProductView {...props} />
    </Suspense>
  );
}

async function ProductView({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || p.subtitle,
    image: p.images.map((i) => i.url),
    sku: p.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Pinnacle Verve" },
    ...(p.ratingCount > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount } }),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...p.variants.map((v) => v.pricePaise)) / 100,
      highPrice: Math.max(...p.variants.map((v) => v.pricePaise)) / 100,
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="border-b border-line bg-sand">
        <div className="page-frame py-3">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: categoryExtras[p.category.slug]?.shortName ?? p.category.name, href: `/collections/${p.category.slug}` },
              { label: p.name },
            ]}
          />
        </div>
      </div>

      <section className="page-frame grid gap-12 py-10 lg:grid-cols-[1fr_minmax(0,calc(var(--spacing)*125))]">
        <ProductGallery images={p.images} badges={p.badges} name={p.name} />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            {p.series && (
              <p className="label-caps text-gold">
                {p.series} <span className="text-muted">• SKU: {p.variants[0]?.sku}</span>
              </p>
            )}
            <h1 className="font-display text-h1 text-ink">{p.name}</h1>
            {(p.description || p.subtitle) && <p className="text-sm leading-[1.375rem] text-body">{p.description || p.subtitle}</p>}
            <Rating avg={p.ratingAvg} count={p.ratingCount} />
          </div>
          <PurchasePanel product={p} />
        </div>
      </section>

      {p.features.length > 0 && (
        <section className="py-20" aria-labelledby="why-title">
          <div className="page-frame flex flex-col gap-10">
            <div className="text-center">
              <p className="label-caps text-gold">Curator&apos;s Architectural Note</p>
              <h2 id="why-title" className="font-display text-h1 text-ink">
                Why We Love It
              </h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {p.features.map((f) => (
                <li key={f.title} className="flex flex-col gap-2 rounded-card bg-sand p-6 shadow-chip">
                  <h3 className="text-base font-medium text-ink">{f.title}</h3>
                  <p className="text-xs leading-[1.125rem] text-muted">{f.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Until images carry a role, the dimension drawing is the image whose alt mentions it. */}
      <SpecSheet product={p} drawing={p.images.find((i) => /dimension/i.test(i.alt))} />
      <CareGrid care={p.care} />
      <Suspense fallback={<div className="page-frame h-64 animate-pulse bg-sand" aria-busy="true" />}>
        <ProductReviews slug={p.slug} />
      </Suspense>
      <Suspense fallback={null}>
        <RelatedProducts slug={p.slug} />
      </Suspense>
    </>
  );
}

async function ProductReviews({ slug }: { slug: string }) {
  return <Reviews page={await getReviews(slug)} />;
}

async function RelatedProducts({ slug }: { slug: string }) {
  return <PairsWellWith items={await getRelated(slug)} />;
}
