import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { hero } from "@/content/home";
import { getProduct } from "@/features/catalog/data";

export function Hero() {
  return (
    <section className="bg-sand" aria-labelledby="hero-title">
      <div className="page-frame grid items-center gap-12 py-16 lg:grid-cols-[1fr_minmax(0,calc(var(--spacing)*140))] lg:py-20">
        <div className="flex flex-col gap-6">
          <p className="flex w-fit items-center gap-2 rounded-pill bg-white px-3 py-1 label-caps text-3xs text-ink shadow-chip">
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            {hero.badge}
          </p>
          <h1 id="hero-title" className="font-display text-display text-ink">
            {hero.titleBefore} <em className="text-bronze">{hero.titleEmphasis}</em> {hero.titleAfter}
          </h1>
          <p className="max-w-xl text-base leading-7 text-body">{hero.body}</p>
          <div className="flex flex-wrap gap-3">
            {hero.ctas.map((c) => (
              <ButtonLink key={c.href} href={c.href} variant={c.variant}>
                {c.label}
              </ButtonLink>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {hero.assurances.map((a) => (
              <li key={a} className="flex items-center gap-1.5">
                <span aria-hidden className="text-gold">✓</span>
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-card shadow-card">
            <Image src={hero.image.src} alt={hero.image.alt} fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
            <Suspense fallback={null}>
              <FeaturedPrice />
            </Suspense>
          </div>
          {/* Moved to the upper edge: in Figma it overlaps the price label and hides the product name. */}
          <figure className="absolute top-12 -left-10 max-w-60 rounded-card bg-white p-4 shadow-card max-lg:hidden">
            <figcaption className="label-caps text-3xs text-gold">Curator&apos;s note</figcaption>
            <blockquote className="mt-2 text-xs leading-[1.125rem] text-ink italic">“{hero.curatorNote.quote}”</blockquote>
            <p className="mt-2 text-3xs tracking-[0.05em] text-muted uppercase">{hero.curatorNote.author}</p>
          </figure>
        </div>
      </div>
    </section>
  );
}

async function FeaturedPrice() {
  await connection(); // live price at request time; keeps builds independent of the API
  const p = await getProduct(hero.featuredSlug);
  if (!p) return null;
  return (
    <Link
      href={`/products/${p.slug}`}
      className="absolute right-4 bottom-4 flex items-center gap-6 rounded-card bg-white/95 px-5 py-3 shadow-card backdrop-blur-[6px] hover:bg-white"
    >
      <span className="flex flex-col">
        <span className="font-display text-lg text-ink">{p.name}</span>
        {p.sizeLabel && <span className="text-2xs text-muted">{p.sizeLabel}</span>}
      </span>
      <Price pricePaise={p.pricePaise} mrpPaise={p.mrpPaise} showDiscount={false} />
    </Link>
  );
}
