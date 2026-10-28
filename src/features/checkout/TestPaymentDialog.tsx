"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/features/cart/CartProvider";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";

/**
 * Stand-in for the payment gateway while PAYMENT_PROVIDER=mock (ROADMAP B1). The outcome is applied by
 * the backend through the same signed-webhook path a real gateway uses.
 */
export function TestPaymentDialog({ order, onDone }: { order: Schemas["OrderCreated"]; onDone: (ref: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { refresh } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Close on hide/unmount too: Next keeps prior routes mounted (hidden), and an open modal <dialog>
  // would stay in the top layer and block the next page.
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  async function complete(outcome: "success" | "failure") {
    setBusy(true);
    setError(null);
    const { error } = await api.POST("/payments/mock/{providerOrderId}/complete", {
      params: { path: { providerOrderId: order.payment.providerOrderId } },
      body: { outcome },
    });
    setBusy(false);
    if (error) {
      setError(problemMessage(error));
      return;
    }
    await refresh();
    ref.current?.close();
    onDone(order.order.ref);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="pay-title"
      onCancel={(e) => e.preventDefault()}
      className="shadow-drawer backdrop:bg-ink/50 m-auto w-full max-w-md bg-white p-0"
    >
      <div className="flex flex-col gap-4 p-8">
        <p className="label-caps text-gold">Test-mode gateway</p>
        <h2 id="pay-title" className="font-display text-h2 text-ink">
          Pay {formatPaise(order.payment.amountPaise)}
        </h2>
        <p className="text-body text-sm">
          Order <strong>{order.order.ref}</strong> is reserved. Choose the simulated payment outcome.
        </p>
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Button size="lg" disabled={busy} onClick={() => complete("success")}>
            Simulate successful payment
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => complete("failure")}>
            Simulate failed payment
          </Button>
        </div>
      </div>
    </dialog>
  );
}
