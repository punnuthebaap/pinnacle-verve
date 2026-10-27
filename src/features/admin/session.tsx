"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type Schemas } from "@/lib/api/client";

export type AdminUser = Schemas["AdminUser"];
export type Area = "catalog" | "orders" | "content" | "users" | "settings" | "audit";

/** Mirrors the API's Can(role, area): owners do everything, other roles only their own area. */
export function can(role: AdminUser["role"], area: Area): boolean {
  return role === "owner" || role === area;
}

/** Only same-app admin paths are allowed as post-login redirects (no open redirect). */
export function safeNext(next: string | null): string {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) && !next.startsWith("/admin/login") ? next : "/admin";
}

type Ctx = { me: AdminUser; signOut: () => Promise<void> };
const AdminContext = createContext<Ctx | null>(null);

/** Loads the signed-in admin; redirects to sign-in when the session is missing or expired. */
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<AdminUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/me").then(({ data }) => {
      if (cancelled) return;
      if (data) setMe(data);
      else router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!me) return <div className="text-muted grid min-h-dvh place-items-center text-sm">Checking your session…</div>;

  const signOut = async () => {
    await api.DELETE("/admin/session");
    router.replace("/admin/login");
  };
  return <AdminContext value={{ me, signOut }}>{children}</AdminContext>;
}

export function useAdmin(): Ctx {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminSessionProvider>");
  return ctx;
}
