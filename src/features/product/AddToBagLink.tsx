"use client";

import { useCart } from "@/features/cart/CartProvider";
import { useHydrated } from "@/lib/useHydrated";

export function AddToBagLink({ variantId, name }: { variantId: string; name: string }) {
  const { add, open, busy } = useCart();
  const ready = useHydrated();
  return (
    <button
      type="button"
      disabled={!ready || busy}
      onClick={async () => (await add(variantId, 1)) && open()}
      aria-label={`Add ${name} to bag`}
      className="text-2xs font-semibold tracking-[0.05em] text-ink uppercase underline underline-offset-4 hover:text-bronze disabled:opacity-50"
    >
      Add to bag
    </button>
  );
}
