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
      <div className="rounded-card bg-sand flex flex-col gap-2 p-6">
        {variant ? (
          <Price pricePaise={variant.pricePaise} mrpPaise={variant.mrpPaise} size="lg" showDiscount={false} />
        ) : (
          <p className="text-danger text-sm">This combination is unavailable.</p>
        )}
        {saving > 0 && <p className="bg-champagne label-caps text-bronze w-fit px-2 py-0.5 tracking-[0.05em]">Save {formatPaise(saving)}</p>}
        <p className="text-muted text-xs leading-[1.125rem]">Inclusive of all taxes ({product.gstRatePercent}% GST) and transit wooden crate packing.</p>
      </div>

      {product.options.map((opt) => (
        <fieldset key={opt.code} className="flex flex-col gap-3">
          <legend className="label-caps text-ink mb-3">
            {opt.name}
            {opt.kind === "swatch" && <span className="text-gold">: {opt.values.find((v) => v.code === selected[opt.code])?.label}</span>}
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
                      className="rounded-pill ring-line-strong peer-checked:ring-ink peer-focus-visible:outline-gold block size-[2.25rem] border-2 border-white ring-1 peer-checked:ring-2 peer-focus-visible:outline-2"
                      style={{ backgroundColor: val.swatchHex }}
                    >
                      <span className="sr-only">{val.label}</span>
                    </span>
                  ) : (
                    <span className="rounded-card border-line-strong peer-checked:border-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline-gold flex min-w-28 flex-col gap-0.5 border bg-white px-3 py-2.5 text-left peer-focus-visible:outline-2">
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
      {variant?.lowStock && <p className="text-danger text-xs font-medium">Only {variant.lowStock} left in this configuration.</p>}
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}

      <div
        role="region"
        aria-label="Quick order"
        hidden={!showBar}
        className="border-line shadow-header fixed inset-x-0 bottom-0 z-20 border-t bg-white/95 backdrop-blur-[6px]"
      >
        <div className="page-frame flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {product.image.url && (
              <span className="bg-sand relative size-10 shrink-0 overflow-hidden">
                <Image src={product.image.url} alt="" fill sizes="40px" className="object-cover" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-ink truncate text-base">{product.name}</p>
              {variantLabel && <p className="text-3xs text-muted truncate tracking-[0.05em] uppercase">Selected: {variantLabel}</p>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {variant && <span className="text-ink text-xl font-semibold">{formatPaise(variant.pricePaise * qty)}</span>}
            <Button onClick={onAdd} disabled={!ready || busy || !variant?.inStock}>
              Quick order
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
