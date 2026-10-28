import type { Metadata } from "next";
import { NewsletterAdmin } from "@/features/admin/NewsletterAdmin";

export const metadata: Metadata = { title: "Newsletter" };

export default function AdminNewsletterPage() {
  return <NewsletterAdmin />;
}
