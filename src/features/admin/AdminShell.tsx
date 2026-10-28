"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AdminSessionProvider, can, useAdmin, type Area } from "./session";

const NAV: { href: string; label: string; area?: Area; soon?: string }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/catalog", label: "Catalogue", area: "catalog" },
  { href: "/admin/orders", label: "Orders", area: "orders" },
  { href: "/admin/settings", label: "Settings", area: "settings" },
  { href: "/admin/reviews", label: "Reviews", area: "content" },
  { href: "/admin/newsletter", label: "Newsletter", area: "content" },
  { href: "/admin/content", label: "Content", area: "content", soon: "A6" },
  { href: "/admin/users", label: "Users", area: "users" },
  { href: "/admin/audit", label: "Audit log", area: "audit" },
  { href: "/admin/account", label: "My account" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminSessionProvider>
      <Frame>{children}</Frame>
    </AdminSessionProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { me, signOut } = useAdmin();
  const pathname = usePathname();
  const items = NAV.filter((n) => !n.area || can(me.role, n.area));
  return (
    <div className="flex flex-1 max-md:flex-col">
      <aside className="bg-night text-mist flex w-full flex-col gap-6 p-6 md:w-60 md:shrink-0">
        <div>
          <p className="font-display text-canvas text-lg tracking-[0.1em] uppercase">Pinnacle Verve</p>
          <p className="label-caps text-gold">Admin</p>
        </div>
        <nav aria-label="Admin">
          <ul className="flex flex-col gap-1">
            {items.map((n) => {
              const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  {n.soon ? (
                    <span className="rounded-card text-mist/50 flex justify-between px-3 py-2 text-sm" aria-disabled="true">
                      {n.label} <span className="text-3xs uppercase">{n.soon}</span>
                    </span>
                  ) : (
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-card block px-3 py-2 text-sm ${active ? "text-canvas bg-white/10" : "hover:bg-white/5"}`}
                    >
                      {n.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-white/10 pt-4 text-xs">
          <span>
            {me.name} <span className="text-mist/60">· {me.role}</span>
          </span>
          <button type="button" onClick={signOut} className="text-gold w-fit text-left underline-offset-4 hover:underline">
            Sign out
          </button>
        </div>
      </aside>
      <main id="main" className="flex-1 p-6 md:p-10">
        {children}
      </main>
    </div>
  );
}

export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8 flex flex-col gap-1">
      <h1 className="font-display text-h1">{title}</h1>
      {description && <p className="text-muted text-sm">{description}</p>}
    </header>
  );
}
