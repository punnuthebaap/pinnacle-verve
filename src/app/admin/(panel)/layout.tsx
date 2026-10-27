import { AdminShell } from "@/features/admin/AdminShell";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
