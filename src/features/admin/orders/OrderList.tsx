"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { PageTitle } from "../AdminShell";
import { can, useAdmin } from "../session";
import { NoticeBar, Select, type Notice } from "../ui";
import { ATTENTION, dateTime, FULFILMENT, ORDER_STATUS, PAYMENT_STATUS } from "./labels";

const PER_PAGE = 25;

type Queue = "" | "to_fulfil" | "attention";
type Query = { q: string; queue: Queue; status: string; paymentStatus: string; fulfilmentStatus: string; page: number };

export function OrderList() {
  const { me } = useAdmin();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState<Query>({ q: "", queue: "", status: "", paymentStatus: "", fulfilmentStatus: "", page: 1 });
  const [data, setData] = useState<Schemas["AdminOrderPage"] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .GET("/admin/orders", {
        params: {
          query: {
            q: query.q || undefined,
            queue: query.queue || undefined,
            status: (query.status || undefined) as Schemas["AdminOrderSummary"]["status"] | undefined,
            paymentStatus: (query.paymentStatus || undefined) as Schemas["AdminOrderSummary"]["paymentStatus"] | undefined,
            fulfilmentStatus: (query.fulfilmentStatus || undefined) as Schemas["FulfilmentStatus"] | undefined,
            page: query.page,
          },
        },
      })
      .then(({ data, error }) => {
        if (cancelled) return;
        setData(data ?? null);
        setNotice(error ? { kind: "error", text: problemMessage(error) } : null);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  if (!can(me.role, "orders")) return <PageTitle title="Orders" description="Your role doesn't include order management." />;
  const pages = data ? Math.max(1, Math.ceil(data.total / PER_PAGE)) : 1;
  const set = (patch: Partial<Query>) => setQuery((s) => ({ ...s, ...patch, page: 1 }));
  const queues: { value: Queue; label: string }[] = [
    { value: "", label: "All orders" },
    { value: "to_fulfil", label: `To fulfil (${data?.counts.toFulfil ?? "…"})` },
    { value: "attention", label: `Needs attention (${data?.counts.attention ?? "…"})` },
  ];

  return (
    <>
      <PageTitle title="Orders" description="Newest first. Paid orders move through crating, transit, delivery and installation." />

      <div role="group" aria-label="Queues" className="mb-4 flex flex-wrap gap-2">
        {queues.map((qu) => (
          <button
            key={qu.value}
            type="button"
            aria-pressed={query.queue === qu.value}
            onClick={() => set({ queue: qu.value })}
            className={buttonClass({ variant: query.queue === qu.value ? "primary" : "secondary" })}
          >
            {qu.label}
          </button>
        ))}
      </div>

      <form
        role="search"
        className="mb-6 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          set({ q });
        }}
      >
        <label className="flex min-w-60 flex-1 flex-col gap-1">
          <span className="label-caps text-muted">Search</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order ref, email, phone or name"
            className="shadow-chip min-h-[2.5rem] bg-white px-3 text-sm"
          />
        </label>
        <Select label="Order" value={query.status} onChange={(e) => set({ status: e.target.value })} className="w-44">
          <option value="">Any</option>
          {Object.entries(ORDER_STATUS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <Select label="Payment" value={query.paymentStatus} onChange={(e) => set({ paymentStatus: e.target.value })} className="w-36">
          <option value="">Any</option>
          {Object.entries(PAYMENT_STATUS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <Select label="Fulfilment" value={query.fulfilmentStatus} onChange={(e) => set({ fulfilmentStatus: e.target.value })} className="w-48">
          <option value="">Any</option>
          {Object.entries(FULFILMENT).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <button type="submit" className={buttonClass({ variant: "quiet" })}>
          Search
        </button>
      </form>

      <NoticeBar notice={notice} />
      <div className="rounded-card shadow-card overflow-x-auto bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand label-caps text-muted">
            <tr>
              <th scope="col" className="p-3">
                Order
              </th>
              <th scope="col" className="p-3">
                Customer
              </th>
              <th scope="col" className="p-3">
                Items
              </th>
              <th scope="col" className="p-3">
                Total
              </th>
              <th scope="col" className="p-3">
                Payment
              </th>
              <th scope="col" className="p-3">
                Fulfilment
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {data?.items.map((o) => (
              <tr key={o.ref}>
                <td className="p-3">
                  <Link href={`/admin/orders/${o.ref}`} className="font-medium hover:underline">
                    {o.ref}
                  </Link>
                  <span className="text-2xs text-muted block">{dateTime.format(new Date(o.createdAt))}</span>
                  {o.attention && <span className="label-caps text-danger block">{ATTENTION[o.attention].title}</span>}
                </td>
                <td className="p-3">
                  {o.customerName}
                  <span className="text-2xs text-muted block">
                    {o.city} · {o.phone}
                  </span>
                </td>
                <td className="p-3">{o.itemCount}</td>
                <td className="p-3">{formatPaise(o.totalPaise)}</td>
                <td className="p-3">
                  {PAYMENT_STATUS[o.paymentStatus]}
                  {o.status === "cancelled" && <span className="text-2xs text-muted block">Order cancelled</span>}
                </td>
                <td className="p-3">{o.status === "placed" ? FULFILMENT[o.fulfilmentStatus] : "—"}</td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={6} className="text-muted p-6 text-center">
                  No orders match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Order pages" className="mt-4 flex items-center gap-3 text-sm">
        <button
          type="button"
          disabled={query.page <= 1}
          onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
          className="underline disabled:opacity-40"
        >
          Previous
        </button>
        <span>
          Page {query.page} of {pages} · {data?.total ?? 0} orders
        </span>
        <button
          type="button"
          disabled={query.page >= pages}
          onClick={() => setQuery((s) => ({ ...s, page: s.page + 1 }))}
          className="underline disabled:opacity-40"
        >
          Next
        </button>
      </nav>
    </>
  );
}
