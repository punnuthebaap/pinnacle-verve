"use client";

import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import { formatPaise } from "@/lib/format";
import Link from "next/link";
import { CartLines } from "./CartLines";
import { useCart } from "./CartProvider";
import { CartSummary } from "./CartSummary";

/** Slide-over bag (Figma "Shopping Bag & Cart Drawer"). Uses <dialog> for focus trapping and Esc. */
export function CartDrawer() {
  const { cart, isOpen, close, error } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  const empty = !cart || cart.items.length === 0;
  const wg = cart?.whiteGlove;
  const progress = wg && wg.thresholdPaise > 0 ? Math.min(100, Math.round(((wg.thresholdPaise - wg.remainingPaise) / wg.thresholdPaise) * 100)) : 0;

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-labelledby="bag-title"
      className="shadow-drawer backdrop:bg-ink/40 fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-105 bg-white p-0 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full flex-col">
        <div className="border-line flex items-center justify-between border-b px-6 py-5">
          <h2 id="bag-title" className="font-display text-h3 text-ink flex items-center gap-2">
            Your Bag
            <span className="bg-sand grid size-6 place-items-center rounded-full text-xs font-semibold">{cart?.itemCount ?? 0}</span>
          </h2>
          <button type="button" onClick={close} aria-label="Close bag" className="bg-sand hover:bg-stone grid size-[2.5rem] place-items-center rounded-full">
            <span aria-hidden className="text-lg leading-none">
              ×
            </span>
          </button>
        </div>

        {!empty && wg && (
          <div className="rounded-card bg-sand mx-6 mt-4 p-4">
            <p className="label-caps text-3xs flex justify-between">
              <span className="text-gold">White-Glove Tier</span>
              <span className="text-ink">{progress}% achieved</span>
            </p>
            <p className="text-body mt-2 text-xs leading-[1.125rem]">
              {wg.remainingPaise > 0
                ? `You are ${formatPaise(wg.remainingPaise)} away from complimentary Pan-India white-glove installation.`
                : "Complimentary Pan-India white-glove installation unlocked."}
            </p>
            <div className="mt-3 h-1 rounded-full bg-white" aria-hidden>
              <div className="bg-gold h-1 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-ink text-2xl">Your bag is empty</p>
              <p className="text-muted text-sm">Discover sculpted mirrors and artisanal luminaires.</p>
              <Link href="/collections" onClick={close} className={buttonClass({})}>
                Explore collections
              </Link>
            </div>
          ) : (
            <CartLines />
          )}
          {error && (
            <p role="alert" className="text-danger mt-3 text-sm">
              {error}
            </p>
          )}
        </div>

        {!empty && cart && (
          <div className="border-line flex flex-col gap-4 border-t px-6 py-5">
            <CartSummary totals={cart.totals} addons={cart.addons} />
            <Link href="/checkout" onClick={close} className={buttonClass({ size: "lg", className: "w-full" })}>
              Proceed to secure checkout — {formatPaise(cart.totals.totalPaise)}
            </Link>
            <Link href="/cart" onClick={close} className="text-muted hover:text-ink text-center text-xs underline underline-offset-2">
              View full bag
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
