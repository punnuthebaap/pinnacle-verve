"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Stars } from "@/components/ui/Stars";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { dateTime } from "./orders/labels";
import { can, useAdmin } from "./session";
import { NoticeBar, Select, SmallButton, Toggle, type Notice } from "./ui";

const PER_PAGE = 25;
type Status = Schemas["ReviewStatus"];
type Query = { status: Status | ""; q: string; rating: string; writtenOnly: boolean; page: number };

const STATUS_LABEL: Record<Status, string> = { pending: "Pending", published: "Published", rejected: "Rejected" };

export function ReviewsAdmin() {
  const { me } = useAdmin();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState<Query>({ status: "pending", q: "", rating: "", writtenOnly: true, page: 1 });
  const [data, setData] = useState<Schemas["AdminReviewPage"] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [reload, setReload] = useState(0);
  const allowed = can(me.role, "content");

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    api
      .GET("/admin/reviews", {
        params: {
          query: {
            status: query.status || undefined,
            q: query.q || undefined,
            rating: query.rating ? Number(query.rating) : undefined,
            writtenOnly: query.writtenOnly,
            page: query.page,
          },
        },
      })
      .then(({ data, error }) => {
        if (cancelled) return;
        setData(data ?? null);
        if (error) setNotice({ kind: "error", text: problemMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [query, reload, allowed]);

  if (!allowed) return <PageTitle title="Reviews" description="Your role doesn't include review moderation." />;
  const set = (patch: Partial<Query>) => setQuery((s) => ({ ...s, ...patch, page: 1 }));
  const pages = data ? Math.max(1, Math.ceil(data.total / PER_PAGE)) : 1;

  async function moderate(r: Schemas["AdminReview"], status: Status) {
    const { error } = await api.PATCH("/admin/reviews/{id}", { params: { path: { id: r.id } }, body: { status } });
    if (error) return setNotice({ kind: "error", text: problemMessage(error) });
    const verb = status === "published" ? "published" : status === "rejected" ? "rejected" : "moved back to pending";
    setNotice({ kind: "ok", text: `Review by ${r.authorName || "a customer"} ${verb}. ${r.product.name}'s rating is updated.` });
    setReload((n) => n + 1);
  }

  const tabs: { value: Status | ""; label: string }[] = [
    { value: "pending", label: `Pending (${data?.pending ?? "…"})` },
    { value: "published", label: "Published" },
    { value: "rejected", label: "Rejected" },
    { value: "", label: "All" },
  ];

  return (
    <>
      <PageTitle
        title="Reviews"
        description="Decide which reviews shoppers see. Ratings update as soon as you publish or reject. Customers' words are never edited."
      />
      <div role="group" aria-label="Status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={query.status === t.value}
            onClick={() => set({ status: t.value })}
            className={buttonClass({ variant: query.status === t.value ? "primary" : "secondary" })}
          >
            {t.label}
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
            placeholder="Review text, author or product"
            className="shadow-chip min-h-[2.5rem] bg-white px-3 text-sm"
          />
        </label>
        <Select label="Stars" value={query.rating} onChange={(e) => set({ rating: e.target.value })} className="w-32">
          <option value="">Any</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} ★
            </option>
          ))}
        </Select>
        <Toggle label="Written reviews only" checked={query.writtenOnly} onChange={(e) => set({ writtenOnly: e.target.checked })} />
        <button type="submit" className={buttonClass({ variant: "quiet" })}>
          Search
        </button>
      </form>

      <NoticeBar notice={notice} />
      <ul className="mt-4 flex flex-col gap-4">
        {data?.items.map((r) => (
          <li key={r.id} className="rounded-card shadow-card flex flex-col gap-2 bg-white p-6">
            <article aria-label={`Review by ${r.authorName || "a customer"} of ${r.product.name}`} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm">
                  <Stars rating={r.rating} />
                  <span className="sr-only">{r.rating} out of 5 stars</span>
                  <Link href={`/products/${r.product.slug}`} target="_blank" className="font-medium underline-offset-4 hover:underline">
                    {r.product.name}
                  </Link>
                </span>
                <span className="label-caps text-muted">{STATUS_LABEL[r.status]}</span>
              </div>
              {r.body ? <p className="text-body text-sm whitespace-pre-line">{r.body}</p> : <p className="text-muted text-sm italic">Rating only</p>}
              <p className="text-2xs text-muted">
                {r.authorName || "Anonymous"}
                {r.authorMeta && ` · ${r.authorMeta}`}
                {r.variantLabel && ` · ${r.variantLabel}`}
                {r.verified && " · Verified purchase"} · {dateTime.format(new Date(r.createdAt))}
                {r.moderatedBy && r.moderatedAt && ` · ${STATUS_LABEL[r.status]} by ${r.moderatedBy}, ${dateTime.format(new Date(r.moderatedAt))}`}
              </p>
            </article>
            <div className="flex flex-wrap gap-2">
              {r.status !== "published" && <SmallButton onClick={() => moderate(r, "published")}>Publish</SmallButton>}
              {r.status !== "rejected" && (
                <SmallButton onClick={() => moderate(r, "rejected")} className="text-danger">
                  Reject
                </SmallButton>
              )}
              {r.status !== "pending" && <SmallButton onClick={() => moderate(r, "pending")}>Back to pending</SmallButton>}
            </div>
          </li>
        ))}
        {data && data.items.length === 0 && (
          <li className="text-muted p-6 text-center text-sm">{query.status === "pending" ? "Nothing waiting for moderation." : "No reviews match."}</li>
        )}
      </ul>
      <nav aria-label="Review pages" className="mt-4 flex items-center gap-3 text-sm">
        <button
          type="button"
          disabled={query.page <= 1}
          onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
          className="underline disabled:opacity-40"
        >
          Previous
        </button>
        <span>
          Page {query.page} of {pages} · {data?.total ?? 0} reviews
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
