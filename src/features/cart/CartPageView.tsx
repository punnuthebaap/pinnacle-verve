"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { formatPaise } from "@/lib/format";
import { CartLines } from "./CartLines";
import { useCart } from "./CartProvider";
import { CartSummary } from "./CartSummary";

// Interim full-page bag; the designed cart page (notes, enhancements, save-to-vault) is milestone M4.
export function CartPageView() {
  const { cart, error } = useCart();
  if (!cart) return <div className="page-frame h-96 animate-pulse py-12" aria-busy="true" />;
  const empty = cart.items.length === 0;

  return (
    <section className="page-frame grid gap-10 py-12 lg:grid-cols-[1fr_calc(var(--spacing)*95)]">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-h1 text-ink">Your Curated Sanctuary</h1>
          <p className="text-sm text-muted">Each piece is framed and inspected in our atelier prior to custom timber-crating.</p>
        </div>
        {empty ? (
          <div className="flex flex-col items-start gap-4 bg-sand p-10">
            <p className="font-display text-h2 text-ink">Your bag is empty.</p>
            <Link href="/collections" className={buttonClass({})}>
              Explore collections
            </Link>
          </div>
        ) : (
          <CartLines />
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      {!empty && (
        <aside className="flex h-fit flex-col gap-5 bg-white p-6 shadow-card">
          <h2 className="font-display text-h3 text-ink">Order summary</h2>
          <CartSummary totals={cart.totals} addons={cart.addons} />
          <Link href="/checkout" className={buttonClass({ size: "lg", className: "w-full" })}>
            Proceed to secure checkout — {formatPaise(cart.totals.totalPaise)}
          </Link>
        </aside>
      )}
    </section>
  );
}
