import type { Metadata } from "next";
import { SettingsAdmin } from "@/features/admin/SettingsAdmin";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return <SettingsAdmin />;
}
