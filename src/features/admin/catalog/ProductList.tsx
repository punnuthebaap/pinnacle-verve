"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { PageTitle } from "../AdminShell";
import { can, useAdmin } from "../session";
import { NoticeBar, Select, type Notice } from "../ui";

const PER_PAGE = 25;

export function ProductList() {
  const { me } = useAdmin();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState({ q: "", categoryId: "", active: "", page: 1 });
  const [cats, setCats] = useState<Schemas["AdminCategory"][]>([]);
  const [data, setData] = useState<Schemas["AdminProductPage"] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    api.GET("/admin/categories").then(({ data }) => data && setCats(data.items));
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .GET("/admin/products", {
        params: {
          query: {
            q: query.q || undefined,
            categoryId: query.categoryId || undefined,
            active: query.active === "" ? undefined : query.active === "true",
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

  if (!can(me.role, "catalog")) return <PageTitle title="Catalogue" description="Your role doesn't include catalogue management." />;
  const pages = data ? Math.max(1, Math.ceil(data.total / PER_PAGE)) : 1;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Catalogue" description="Products, variants, prices, stock and filters. Changes appear on the storefront immediately." />
        <div className="flex gap-2">
          <Link href="/admin/catalog/categories" className={buttonClass({ variant: "secondary" })}>
            Categories &amp; filters
          </Link>
          <Link href="/admin/catalog/products/new" className={buttonClass({})}>
            New product
          </Link>
        </div>
      </div>

      <form
        role="search"
        className="mb-6 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery((s) => ({ ...s, q, page: 1 }));
        }}
      >
        <label className="flex min-w-60 flex-1 flex-col gap-1">
          <span className="label-caps text-muted">Search</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, slug or SKU"
            className="shadow-chip min-h-[2.5rem] bg-white px-3 text-sm"
          />
        </label>
        <Select label="Category" value={query.categoryId} onChange={(e) => setQuery((s) => ({ ...s, categoryId: e.target.value, page: 1 }))} className="w-56">
          <option value="">All categories</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select label="Status" value={query.active} onChange={(e) => setQuery((s) => ({ ...s, active: e.target.value, page: 1 }))} className="w-40">
          <option value="">All</option>
          <option value="true">Live</option>
          <option value="false">Hidden</option>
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
                Product
              </th>
              <th scope="col" className="p-3">
                Category
              </th>
              <th scope="col" className="p-3">
                Variants
              </th>
              <th scope="col" className="p-3">
                Stock
              </th>
              <th scope="col" className="p-3">
                From
              </th>
              <th scope="col" className="p-3">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {data?.items.map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <Link href={`/admin/catalog/products/${p.id}`} className="flex items-center gap-3 hover:underline">
                    <span className="rounded-card bg-sand relative size-10 shrink-0 overflow-hidden">
                      {p.imageUrl && <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />}
                    </span>
                    <span>
                      <span className="block font-medium">{p.name}</span>
                      <span className="text-2xs text-muted">/{p.slug}</span>
                    </span>
                  </Link>
                </td>
                <td className="p-3">{p.categoryName}</td>
                <td className="p-3">{p.variantCount}</td>
                <td className={`p-3 ${p.totalStock <= 3 ? "text-danger" : ""}`}>{p.totalStock}</td>
                <td className="p-3">{p.variantCount ? formatPaise(p.minPricePaise) : "—"}</td>
                <td className="p-3">{p.isActive ? <span className="text-success">Live</span> : <span className="text-muted">Hidden</span>}</td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={6} className="text-muted p-6 text-center">
                  No products match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Product pages" className="mt-4 flex items-center gap-3 text-sm">
        <button
          type="button"
          disabled={query.page <= 1}
          onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
          className="underline disabled:opacity-40"
        >
          Previous
        </button>
        <span>
          Page {query.page} of {pages} · {data?.total ?? 0} products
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
