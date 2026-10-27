"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, problemMessage, type Cart } from "@/lib/api/client";

type CartState = {
  cart: Cart | null;
  /** True while a mutation is in flight. */
  busy: boolean;
  error: string | null;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  refresh: () => Promise<void>;
  add: (variantId: string, quantity: number) => Promise<boolean>;
  update: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  setAddons: (codes: string[]) => Promise<void>;
  setNotes: (notes: string) => Promise<void>;
};

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);

  // Every cart endpoint returns the full priced cart, so the server stays the single source of truth.
  const run = useCallback(async (call: () => Promise<{ data?: Cart; error?: unknown }>) => {
    setBusy(true);
    setError(null);
    try {
      const { data, error } = await call();
      if (data) setCart(data);
      if (error) setError(problemMessage(error));
      return !error;
    } catch {
      setError("We couldn't reach the store. Check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await run(() => api.GET("/cart"));
  }, [run]);

  // Initial load: state is only set from the async callback (not synchronously in the effect).
  useEffect(() => {
    let cancelled = false;
    api
      .GET("/cart")
      .then(({ data }) => !cancelled && data && setCart(data))
      .catch(() => !cancelled && setError("We couldn't load your bag."));
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<CartState>(
    () => ({
      cart,
      busy,
      error,
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      refresh,
      add: (variantId, quantity) => run(() => api.POST("/cart/items", { body: { variantId, quantity } })),
      update: async (itemId, quantity) => {
        await run(() => api.PATCH("/cart/items/{itemId}", { params: { path: { itemId } }, body: { quantity } }));
      },
      remove: async (itemId) => {
        await run(() => api.DELETE("/cart/items/{itemId}", { params: { path: { itemId } } }));
      },
      setAddons: async (codes) => {
        await run(() => api.PUT("/cart/addons", { body: { codes } }));
      },
      setNotes: async (notes) => {
        await run(() => api.PUT("/cart/notes", { body: { notes } }));
      },
    }),
    [cart, busy, error, isOpen, refresh, run],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
