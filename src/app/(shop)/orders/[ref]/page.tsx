import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/features/orders/OrderConfirmation";

export const metadata: Metadata = { title: "Order Confirmation", robots: { index: false } };

export default function OrderPage({ params }: PageProps<"/orders/[ref]">) {
  return (
    <Suspense fallback={<div className="page-frame h-96 animate-pulse py-12" aria-busy="true" />}>
      <OrderRef params={params} />
    </Suspense>
  );
}

async function OrderRef({ params }: Pick<PageProps<"/orders/[ref]">, "params">) {
  const { ref } = await params;
  return <OrderConfirmation orderRef={ref} />;
}
