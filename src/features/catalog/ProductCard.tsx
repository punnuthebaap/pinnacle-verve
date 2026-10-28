import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import type { ProductSummary } from "@/lib/api/client";

// Canonical listing card = "Shop All Mirrors" card (decision D11).
export function ProductCard({ product, priority }: { product: ProductSummary; priority?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <article className="group shadow-card relative flex w-full flex-col bg-white">
      <div className="bg-sand relative aspect-[4/5] overflow-hidden">
        {product.image.url && (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {product.badges.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
            {product.badges.map((b) => (
              <Badge key={b.label} {...b} />
            ))}
          </div>
        )}
        <Link
          href="/wishlist"
          aria-label={`Save ${product.name}`}
          className="rounded-pill shadow-chip absolute top-3 right-3 z-10 grid size-[2rem] place-items-center bg-white/90 backdrop-blur-[2px]"
        >
          <Image src="/icons/heart-sm.svg" alt="" width={15} height={13.7625} />
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          {product.materialLabel && <p className="label-caps text-gold">{product.materialLabel}</p>}
          <Rating avg={product.ratingAvg} count={product.ratingCount} />
        </div>
        <h3 className="font-display text-h3 text-ink leading-[1.875rem]">
          <Link href={href} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {product.subtitle && <p className="text-muted text-xs leading-[1.125rem]">{product.subtitle}</p>}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          {/* Urgency replaces the discount label when stock is low (as in Figma). */}
          <Price pricePaise={product.pricePaise} mrpPaise={product.mrpPaise} showDiscount={!product.lowStock} />
          {product.lowStock && <span className="label-caps text-danger tracking-[0.05em]">Only {product.lowStock} left</span>}
          {!product.inStock && <span className="label-caps text-muted tracking-[0.05em]">Sold out</span>}
        </div>
        {product.shippingNote && <p className="text-2xs text-muted leading-[1.375rem]">{product.shippingNote}</p>}
      </div>
    </article>
  );
}
