"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCart } from "@/features/cart/CartProvider";
import type { ProductDetail } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { findVariant, initialSelection, priceFor } from "./variant";

const MAX_QTY = 10;

export function PurchasePanel({ product }: { product: ProductDetail }) {
  const { add, busy, error, open } = useCart();
  // Buttons stay disabled until hydrated, so an early click is never silently lost.
  const ready = useHydrated();
  const [selected, setSelected] = useState(() => initialSelection(product));
  const [qty, setQty] = useState(1);
  const variant = findVariant(product.variants, selected);
  const maxQty = variant?.lowStock ?? MAX_QTY;

  async function onAdd() {
    if (!variant) return;
    if (await add(variant.id, qty)) open();
  }

  const saving = variant ? variant.mrpPaise - variant.pricePaise : 0;

  // Sticky buy bar: shown once the main CTA has scrolled above the viewport (decision D13).
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const variantLabel = product.options
    .map((o) => o.values.find((v) => v.code === selected[o.code]))
    .filter(Boolean)
    .map((v) => (v!.detail ? `${v!.label} (${v!.detail})` : v!.label))
    .join(" • ");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 rounded-card bg-sand p-6">
        {variant ? <Price pricePaise={variant.pricePaise} mrpPaise={variant.mrpPaise} size="lg" showDiscount={false} /> : <p className="text-sm text-danger">This combination is unavailable.</p>}
        {saving > 0 && (
          <p className="w-fit bg-champagne px-2 py-0.5 label-caps tracking-[0.05em] text-bronze">
            Save {formatPaise(saving)}
          </p>
        )}
        <p className="text-xs leading-[1.125rem] text-muted">Inclusive of all taxes ({product.gstRatePercent}% GST) and transit wooden crate packing.</p>
      </div>

      {product.options.map((opt) => (
        <fieldset key={opt.code} className="flex flex-col gap-3">
          <legend className="mb-3 label-caps text-ink">
            {opt.name}
            {opt.kind === "swatch" && (
              <span className="text-gold">: {opt.values.find((v) => v.code === selected[opt.code])?.label}</span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {opt.values.map((val) => {
              const checked = selected[opt.code] === val.code;
              const price = priceFor(product.variants, selected, opt.code, val.code);
              const id = `${opt.code}-${val.code}`;
              return (
                <label key={val.code} htmlFor={id} className="cursor-pointer">
                  <input
                    id={id}
                    type="radio"
                    name={opt.code}
                    value={val.code}
                    checked={checked}
                    onChange={() => setSelected((s) => ({ ...s, [opt.code]: val.code }))}
                    className="peer sr-only"
                  />
                  {opt.kind === "swatch" ? (
                    <span
                      title={val.label}
                      className="block size-[2.25rem] rounded-pill border-2 border-white ring-1 ring-line-strong peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold"
                      style={{ backgroundColor: val.swatchHex }}
                    >
                      <span className="sr-only">{val.label}</span>
                    </span>
                  ) : (
                    <span className="flex min-w-28 flex-col gap-0.5 rounded-card border border-line-strong bg-white px-3 py-2.5 text-left peer-checked:border-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-gold">
                      <span className="label-caps">{val.label}</span>
                      {val.detail && <span className="text-2xs opacity-80">{val.detail}</span>}
                      {opt.code === "dimension" && price !== undefined && <span className="text-2xs font-semibold">{formatPaise(price)}</span>}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div ref={ctaRef} className="flex flex-wrap items-stretch gap-2">
        <QuantityStepper label="Quantity" value={qty} max={maxQty} onChange={setQty} disabled={!variant?.inStock} />
        <Button onClick={onAdd} disabled={!ready || busy || !variant?.inStock} size="lg" className="flex-1">
          <Image src="/icons/bag.svg" alt="" width={13.3333} height={16.6667} className="invert" />
          {!variant?.inStock ? "Sold out" : busy ? "Adding…" : `Add to cart — ${formatPaise((variant?.pricePaise ?? 0) * qty)}`}
        </Button>
      </div>
      {variant?.lowStock && <p className="text-xs font-medium text-danger">Only {variant.lowStock} left in this configuration.</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div
        role="region"
        aria-label="Quick order"
        hidden={!showBar}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 shadow-header backdrop-blur-[6px]"
      >
        <div className="page-frame flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {product.image.url && (
              <span className="relative size-10 shrink-0 overflow-hidden bg-sand">
                <Image src={product.image.url} alt="" fill sizes="40px" className="object-cover" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-base text-ink">{product.name}</p>
              {variantLabel && <p className="truncate text-3xs tracking-[0.05em] text-muted uppercase">Selected: {variantLabel}</p>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {variant && <span className="text-xl font-semibold text-ink">{formatPaise(variant.pricePaise * qty)}</span>}
            <Button onClick={onAdd} disabled={!ready || busy || !variant?.inStock}>
              Quick order
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
