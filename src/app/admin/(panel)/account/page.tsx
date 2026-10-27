import type { Metadata } from "next";
import { AccountAdmin } from "@/features/admin/AccountAdmin";

export const metadata: Metadata = { title: "My account" };

export default function AdminAccountPage() {
  return <AccountAdmin />;
}
