import type { Metadata } from "next";
import { CategoriesAdmin } from "@/features/admin/catalog/CategoriesAdmin";

export const metadata: Metadata = { title: "Categories & filters" };

export default function AdminCategoriesPage() {
  return <CategoriesAdmin />;
}
