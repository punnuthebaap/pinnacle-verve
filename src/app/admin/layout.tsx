import type { Metadata } from "next";

// Admin panel (decisions D32–D35): private, never indexed, no storefront chrome.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Pinnacle Verve Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="bg-canvas text-ink flex min-h-dvh flex-col">{children}</div>;
}
