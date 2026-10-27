"use client";

import Image from "next/image";
import Link from "next/link";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatPaise } from "@/lib/format";
import { useCart } from "./CartProvider";

export function CartLines() {
  const { cart, busy, update, remove } = useCart();
  if (!cart) return null;
  return (
    <ul className="flex flex-col gap-3">
      {cart.items.map((item) => (
        <li key={item.id} className="flex gap-4 rounded-card bg-sand p-3">
          <Link href={`/products/${item.productSlug}`} className="relative size-16 shrink-0 overflow-hidden bg-stone">
            {item.image.url && <Image src={item.image.url} alt={item.image.alt} fill sizes="64px" className="object-cover" />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {item.eyebrow && <p className="label-caps text-3xs text-gold">{item.eyebrow}</p>}
                <Link href={`/products/${item.productSlug}`} className="block truncate font-display text-[0.9375rem] leading-5 text-ink">
                  {item.productName}
                </Link>
                {item.variantLabel && <p className="text-xs leading-[1.125rem] text-muted">{item.variantLabel}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                disabled={busy}
                className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
                aria-label={`Remove ${item.productName}`}
              >
                Remove
              </button>
            </div>
            <div className="flex items-center justify-between">
              <QuantityStepper
                compact
                label={`Quantity for ${item.productName}`}
                value={item.quantity}
                max={item.maxQuantity}
                disabled={busy}
                onChange={(q) => update(item.id, q)}
              />
              <span className="text-sm font-semibold text-ink">{formatPaise(item.lineTotalPaise)}</span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
