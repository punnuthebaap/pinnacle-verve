import type { Metadata } from "next";
import { UsersAdmin } from "@/features/admin/UsersAdmin";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return <UsersAdmin />;
}
