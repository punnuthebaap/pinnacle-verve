import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ProductSummary } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { AddToBagLink } from "./AddToBagLink";

export function PairsWellWith({ items }: { items: ProductSummary[] }) {
  if (items.length === 0) return null;
  return (
    <section className="py-20" aria-labelledby="pairs-title">
      <div className="page-frame flex flex-col gap-10">
        <SectionHeading id="pairs-title" eyebrow="Harmonious Curation" title="Pairs Well With" align="left" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.id} className="relative flex flex-col gap-3 rounded-card bg-sand p-2 pb-4 shadow-chip">
              <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-white">
                {p.image.url && <Image src={p.image.url} alt={p.image.alt} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />}
                {p.badges[0] && (
                  <span className="absolute top-2 left-2">
                    <Badge {...p.badges[0]} tone="light" />
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 px-2">
                {p.materialLabel && <p className="text-[10px] tracking-[0.05em] text-muted uppercase">{p.materialLabel}</p>}
                <h3 className="text-base font-medium text-ink">
                  <Link href={`/products/${p.slug}`} className="hover:underline">
                    {p.name}
                  </Link>
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-ink">{formatPaise(p.pricePaise)}</span>
                  {p.inStock && <AddToBagLink variantId={p.defaultVariantId} name={p.name} />}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
