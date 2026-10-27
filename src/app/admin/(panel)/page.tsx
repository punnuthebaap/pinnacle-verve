import type { Metadata } from "next";
import { Dashboard } from "@/features/admin/Dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function AdminHome() {
  return <Dashboard />;
}
