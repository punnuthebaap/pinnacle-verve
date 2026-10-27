import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "@/features/admin/catalog/ProductEditor";

export const metadata: Metadata = { title: "Edit product" };

export default function AdminEditProductPage({ params }: PageProps<"/admin/catalog/products/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted text-sm">Loading…</p>}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/catalog/products/[id]">, "params">) {
  const { id } = await params;
  return <ProductEditor id={id} />;
}
