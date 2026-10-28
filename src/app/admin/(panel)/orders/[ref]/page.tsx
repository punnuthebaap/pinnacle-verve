import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/features/admin/orders/OrderDetail";

export const metadata: Metadata = { title: "Order" };

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[ref]">) {
  return (
    <Suspense fallback={<p className="text-muted text-sm">Loading…</p>}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Pick<PageProps<"/admin/orders/[ref]">, "params">) {
  const { ref } = await params;
  return <OrderDetail orderRef={ref} />;
}
