import type { Metadata } from "next";
import { ContentAdmin } from "@/features/admin/ContentAdmin";

export const metadata: Metadata = { title: "Content" };

export default function AdminContentPage() {
  return <ContentAdmin />;
}
