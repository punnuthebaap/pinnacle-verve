import { Suspense } from "react";
import { AdminShell } from "@/features/admin/AdminShell";

// The shell reads the URL (usePathname) and the session on the client, so it sits in a Suspense
// boundary: required for dynamic routes such as /admin/catalog/products/[id] under Cache Components.
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-muted">Loading admin…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
