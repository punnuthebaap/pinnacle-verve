"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { can, useAdmin, type Area } from "./session";

const CARDS: { area?: Area; href: string; title: string; body: string; ready: boolean }[] = [
  { area: "catalog", href: "/admin/catalog", title: "Catalogue", body: "Products, variants, prices, stock and filters.", ready: true },
  { area: "orders", href: "/admin/orders", title: "Orders", body: "Search orders and move them through crating, transit and installation.", ready: true },
  { area: "settings", href: "/admin/settings", title: "Settings", body: "Thresholds, add-ons, GST rate, payment methods and order expiry.", ready: true },
  { area: "content", href: "/admin/reviews", title: "Reviews", body: "Publish or reject customer reviews; product ratings follow.", ready: true },
  { area: "content", href: "/admin/newsletter", title: "Newsletter", body: "Subscribers from the footer form; download as CSV.", ready: true },
  { area: "content", href: "/admin/content", title: "Content", body: "Announcement bar, navigation, footer, homepage text and pages.", ready: true },
  { area: "users", href: "/admin/users", title: "Users", body: "Invite staff, assign roles, disable accounts and reset passwords.", ready: true },
  { area: "audit", href: "/admin/audit", title: "Audit log", body: "Every sign-in and change, with who made it and when.", ready: true },
];

export function Dashboard() {
  const { me } = useAdmin();
  const cards = CARDS.filter((c) => !c.area || can(me.role, c.area));
  const [counts, setCounts] = useState<{ toFulfil: number; attention: number } | null>(null);
  const seesOrders = can(me.role, "orders");
  const [pendingReviews, setPendingReviews] = useState<number | null>(null);
  const seesContent = can(me.role, "content");
  useEffect(() => {
    if (seesContent) api.GET("/admin/reviews").then(({ data }) => data && setPendingReviews(data.pending));
  }, [seesContent]);
  useEffect(() => {
    if (seesOrders) api.GET("/admin/orders").then(({ data }) => data && setCounts(data.counts));
  }, [seesOrders]);
  return (
    <>
      <PageTitle title={`Welcome, ${me.name.split(" ")[0]}`} description={`Signed in as ${me.email} (${me.role}).`} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href} className="rounded-card shadow-card relative flex flex-col gap-2 bg-white p-6">
            <h2 className="font-display text-h3">
              {c.ready ? (
                <Link href={c.href} className="after:absolute after:inset-0 hover:underline">
                  {c.title}
                </Link>
              ) : (
                c.title
              )}
            </h2>
            <p className="text-muted text-sm">{c.body}</p>
            {c.href === "/admin/reviews" && pendingReviews !== null && (
              <p className={`text-sm ${pendingReviews ? "text-danger" : ""}`}>{pendingReviews} waiting for moderation</p>
            )}
            {c.area === "orders" && counts && (
              <p className={`text-sm ${counts.attention ? "text-danger" : ""}`}>
                {counts.toFulfil} to fulfil · {counts.attention} need attention
              </p>
            )}
            {!c.ready && <span className="label-caps text-gold">Coming next</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
