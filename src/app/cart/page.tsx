import type { Metadata } from "next";
import { CartPageView } from "@/features/cart/CartPageView";

export const metadata: Metadata = { title: "Your Bag", robots: { index: false } };

export default function CartPage() {
  return <CartPageView />;
}
