"use client";

import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { api, problemMessage } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema";
import { PageTitle } from "./AdminShell";
import { dateTime } from "./orders/labels";
import { can, useAdmin } from "./session";
import { ConfirmDialog, NoticeBar, SmallButton, type Notice } from "./ui";

const PER_PAGE = 25;
type Page = paths["/admin/newsletter"]["get"]["responses"][200]["content"]["application/json"];

export function NewsletterAdmin() {
  const { me } = useAdmin();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState({ q: "", page: 1 });
  const [data, setData] = useState<Page | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const allowed = can(me.role, "content");

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    api.GET("/admin/newsletter", { params: { query: { q: query.q || undefined, page: query.page } } }).then(({ data, error }) => {
      if (cancelled) return;
      setData(data ?? null);
      if (error) setNotice({ kind: "error", text: problemMessage(error) });
    });
    return () => {
      cancelled = true;
    };
  }, [query, reload, allowed]);

  if (!allowed) return <PageTitle title="Newsletter" description="Your role doesn't include the newsletter list." />;
  const pages = data ? Math.max(1, Math.ceil(data.total / PER_PAGE)) : 1;

  async function remove(email: string) {
    setRemoving(null);
    const { error } = await api.DELETE("/admin/newsletter/{email}", { params: { path: { email } } });
    if (error) return setNotice({ kind: "error", text: problemMessage(error) });
    setNotice({ kind: "ok", text: `${email} removed from the list.` });
    setReload((n) => n + 1);
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Newsletter" description="People who subscribed from the storefront footer. Downloads are recorded in the audit log." />
        <a href="/api/v1/admin/newsletter/export" download="newsletter-subscribers.csv" className={buttonClass({ variant: "secondary" })}>
          Download CSV
        </a>
      </div>
      <form
        role="search"
        className="mb-6 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery({ q, page: 1 });
        }}
      >
        <label className="flex min-w-60 flex-1 flex-col gap-1">
          <span className="label-caps text-muted">Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Email address" className="shadow-chip min-h-[2.5rem] bg-white px-3 text-sm" />
        </label>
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
                Email
              </th>
              <th scope="col" className="p-3">
                Subscribed
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {data?.items.map((s) => (
              <tr key={s.email}>
                <td className="p-3">{s.email}</td>
                <td className="text-muted p-3">{dateTime.format(new Date(s.createdAt))}</td>
                <td className="p-3 text-right">
                  <SmallButton onClick={() => setRemoving(s.email)}>
                    Remove<span className="sr-only"> {s.email}</span>
                  </SmallButton>
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={3} className="text-muted p-6 text-center">
                  No subscribers match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Subscriber pages" className="mt-4 flex items-center gap-3 text-sm">
        <button
          type="button"
          disabled={query.page <= 1}
          onClick={() => setQuery((s) => ({ ...s, page: s.page - 1 }))}
          className="underline disabled:opacity-40"
        >
          Previous
        </button>
        <span>
          Page {query.page} of {pages} · {data?.total ?? 0} subscribers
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
      {removing && (
        <ConfirmDialog
          title="Remove this subscriber?"
          body={`${removing} won't receive newsletters any more. Use this when someone asks to be removed.`}
          confirmLabel="Remove"
          onConfirm={() => void remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
