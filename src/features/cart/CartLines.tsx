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
        <li key={item.id} className="rounded-card bg-sand flex gap-4 p-3">
          <Link href={`/products/${item.productSlug}`} className="bg-stone relative size-16 shrink-0 overflow-hidden">
            {item.image.url && <Image src={item.image.url} alt={item.image.alt} fill sizes="64px" className="object-cover" />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {item.eyebrow && <p className="label-caps text-3xs text-gold">{item.eyebrow}</p>}
                <Link href={`/products/${item.productSlug}`} className="font-display text-ink block truncate text-[0.9375rem] leading-5">
                  {item.productName}
                </Link>
                {item.variantLabel && <p className="text-muted text-xs leading-[1.125rem]">{item.variantLabel}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                disabled={busy}
                className="text-muted hover:text-ink text-xs underline-offset-2 hover:underline"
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
              <span className="text-ink text-sm font-semibold">{formatPaise(item.lineTotalPaise)}</span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
