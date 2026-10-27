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
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[420px] bg-white p-0 shadow-drawer backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id="bag-title" className="flex items-center gap-2 font-display text-[22px] text-ink">
            Your Bag
            <span className="grid size-6 place-items-center rounded-full bg-sand text-xs font-semibold">{cart?.itemCount ?? 0}</span>
          </h2>
          <button type="button" onClick={close} aria-label="Close bag" className="grid size-10 place-items-center rounded-full bg-sand hover:bg-stone">
            <span aria-hidden className="text-lg leading-none">×</span>
          </button>
        </div>

        {!empty && wg && (
          <div className="mx-6 mt-4 rounded-card bg-sand p-4">
            <p className="flex justify-between label-caps text-[10px]">
              <span className="text-gold">White-Glove Tier</span>
              <span className="text-ink">{progress}% achieved</span>
            </p>
            <p className="mt-2 text-xs leading-[18px] text-body">
              {wg.remainingPaise > 0
                ? `You are ${formatPaise(wg.remainingPaise)} away from complimentary Pan-India white-glove installation.`
                : "Complimentary Pan-India white-glove installation unlocked."}
            </p>
            <div className="mt-3 h-1 rounded-full bg-white" aria-hidden>
              <div className="h-1 rounded-full bg-gold" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-2xl text-ink">Your bag is empty</p>
              <p className="text-sm text-muted">Discover sculpted mirrors and artisanal luminaires.</p>
              <Link href="/collections" onClick={close} className={buttonClass({})}>
                Explore collections
              </Link>
            </div>
          ) : (
            <CartLines />
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {error}
            </p>
          )}
        </div>

        {!empty && cart && (
          <div className="flex flex-col gap-4 border-t border-line px-6 py-5">
            <CartSummary totals={cart.totals} addons={cart.addons} />
            <Link href="/checkout" onClick={close} className={buttonClass({ size: "lg", className: "w-full" })}>
              Proceed to secure checkout — {formatPaise(cart.totals.totalPaise)}
            </Link>
            <Link href="/cart" onClick={close} className="text-center text-xs text-muted underline underline-offset-2 hover:text-ink">
              View full bag
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
