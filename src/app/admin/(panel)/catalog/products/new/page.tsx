import type { Metadata } from "next";
import { ProductEditor } from "@/features/admin/catalog/ProductEditor";

export const metadata: Metadata = { title: "New product" };

export default function AdminNewProductPage() {
  return <ProductEditor />;
}
