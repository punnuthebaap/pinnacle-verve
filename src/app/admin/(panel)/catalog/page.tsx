import type { Metadata } from "next";
import { ProductList } from "@/features/admin/catalog/ProductList";

export const metadata: Metadata = { title: "Catalogue" };

export default function AdminCatalogPage() {
  return <ProductList />;
}
