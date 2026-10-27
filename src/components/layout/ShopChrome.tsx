import type { ReactNode } from "react";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { CartProvider } from "@/features/cart/CartProvider";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Storefront frame (header, footer, bag). Used by the (shop) layout and the global 404. */
export function ShopChrome({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <a href="#main" className="sr-only z-50 bg-ink px-4 py-2 text-canvas focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
