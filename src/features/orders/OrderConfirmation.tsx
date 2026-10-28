"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CartSummary } from "@/features/cart/CartSummary";
import { api, type Order } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { OrderTimeline } from "./OrderTimeline";

const POLL_MS = 2000;
const MAX_POLLS = 15;

/** Order status page. Client-side because the order is visible only to the session that placed it. */
export function OrderConfirmation({ orderRef }: { orderRef: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let polls = 0;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const load = async () => {
      const { data, response } = await api.GET("/orders/{ref}", { params: { path: { ref: orderRef } } });
      if (cancelled) return;
      if (response.status === 404 || !data) {
        setMissing(true);
        return;
      }
      setOrder(data);
      // Payment is confirmed asynchronously by the gateway webhook.
      if (data.paymentStatus === "pending" && ++polls < MAX_POLLS) timer = setTimeout(load, POLL_MS);
    };
    void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderRef]);

  if (missing) {
    return (
      <section className="page-frame flex min-h-[40vh] flex-col items-start justify-center gap-4 py-16">
        <h1 className="font-display text-h1 text-ink">We couldn&apos;t find this order.</h1>
        <p className="text-body text-sm">Orders are visible on the device they were placed from. Check your confirmation email for details.</p>
        <Link href="/collections" className={buttonClass({})}>
          Continue browsing
        </Link>
      </section>
    );
  }
  if (!order) return <div className="page-frame h-96 animate-pulse py-12" aria-busy="true" />;

  const a = order.shippingAddress;
  // Staff can cancel a paid order (refund due or done); that outcome takes precedence over the payment state.
  const state = order.status === "cancelled" && (order.paymentStatus === "paid" || order.paymentStatus === "refunded") ? "cancelled" : order.paymentStatus;

  return (
    <div className="page-frame flex flex-col gap-10 py-16">
      <header className="flex flex-col items-center gap-4 text-center" aria-live="polite">
        {state === "paid" && (
          <>
            <p className="rounded-pill bg-sand label-caps text-3xs text-ink px-4 py-1.5">Payment verified • Atelier commission created</p>
            <h1 className="font-display text-h1 text-ink max-w-3xl">Thank you, {a.fullName}. Your order is confirmed.</h1>
          </>
        )}
        {state === "cancelled" && (
          <>
            <h1 className="font-display text-h1 text-ink">This order has been cancelled.</h1>
            <p className="text-body text-sm">
              {order.paymentStatus === "refunded"
                ? "Your payment has been refunded in full to the original payment method."
                : "Your payment will be refunded in full to the original payment method."}
            </p>
          </>
        )}
        {state === "pending" && <h1 className="font-display text-h1 text-ink">Confirming your payment…</h1>}
        {state === "failed" && (
          <>
            <h1 className="font-display text-h1 text-ink">Payment was not completed.</h1>
            <p className="text-body text-sm">No amount was captured and your reserved pieces have been released.</p>
            <Link href="/checkout" className={buttonClass({})}>
              Try again
            </Link>
          </>
        )}
        {state === "expired" && (
          <>
            <h1 className="font-display text-h1 text-ink">This reservation has expired.</h1>
            <p className="text-body text-sm">Payment wasn&apos;t completed in time, so the reserved pieces were released. Your bag is still saved.</p>
            <Link href="/cart" className={buttonClass({})}>
              Return to bag
            </Link>
          </>
        )}
        <p className="text-body text-sm">
          Order reference <strong className="text-ink">#{order.ref}</strong> • Placed on{" "}
          {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} • Updates to {order.email}
        </p>
      </header>

      {state === "paid" && <OrderTimeline fulfilment={order.fulfilmentStatus} tracking={order.tracking} />}

      <div className="grid gap-6 lg:grid-cols-[1fr_calc(var(--spacing)*95)]">
        <section className="shadow-card flex flex-col gap-4 bg-white p-8" aria-labelledby="items-title">
          <h2 id="items-title" className="font-display text-h3 text-ink">
            Commissioned Pieces ({order.items.reduce((n, i) => n + i.quantity, 0)})
          </h2>
          <ul className="flex flex-col gap-3">
            {order.items.map((i) => (
              <li key={i.sku} className="bg-sand flex gap-4 p-4">
                <div className="bg-stone relative size-20 shrink-0 overflow-hidden">
                  {i.image.url && <Image src={i.image.url} alt={i.image.alt} fill sizes="80px" className="object-cover" />}
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-ink flex justify-between gap-2 text-base font-medium">
                    {i.productName} <span>{formatPaise(i.lineTotalPaise)}</span>
                  </p>
                  <p className="text-muted text-xs">{i.variantLabel}</p>
                  <p className="text-muted text-xs">Qty: {i.quantity}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <section className="shadow-card flex flex-col gap-2 bg-white p-6" aria-labelledby="addr-title">
            <h2 id="addr-title" className="label-caps text-gold">
              Delivery & placement location
            </h2>
            <address className="text-body text-sm leading-6 not-italic">
              <strong className="text-ink">{a.fullName}</strong>
              <br />
              {a.line1}
              {a.line2 && <>, {a.line2}</>}
              <br />
              {a.city}, {a.state} — {a.pincode}
              <br />
              +91 {a.phone}
            </address>
            {order.notes && (
              <div className="rounded-card bg-sand mt-2 p-3">
                <p className="label-caps text-3xs text-muted">Installation &amp; access instructions</p>
                <p className="text-body mt-1 text-xs">“{order.notes}”</p>
              </div>
            )}
          </section>
          <section className="shadow-card flex flex-col gap-4 bg-white p-6" aria-labelledby="pay-title">
            <h2 id="pay-title" className="label-caps text-gold">
              Payment & tax breakdown
            </h2>
            <CartSummary totals={order.totals} addons={order.addons} />
            {order.gstin && <p className="text-muted text-xs">Registered GSTIN: {order.gstin}</p>}
          </section>
        </div>
      </div>
      <div className="flex justify-center">
        <Link href="/collections" className={buttonClass({ variant: "quiet" })}>
          Explore more collections
        </Link>
      </div>
    </div>
  );
}
