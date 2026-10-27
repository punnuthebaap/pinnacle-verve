import type { Metadata } from "next";
import { CheckoutForm } from "@/features/checkout/CheckoutForm";

export const metadata: Metadata = { title: "Secure Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return <CheckoutForm />;
}
