"use client";

import { useEffect, useState } from "react";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { can, useAdmin } from "./session";

const PER_PAGE = 50;
const dateFmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "medium" });

export function AuditLog() {
  const { me } = useAdmin();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Schemas["AuditPage"] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/audit", { params: { query: { page } } }).then(({ data, error }) => {
      if (cancelled) return;
      setData(data ?? null);
      setError(error ? problemMessage(error) : null);
    });
    return () => {
      cancelled = true;
    };
  }, [page]);

  if (!can(me.role, "audit")) return <PageTitle title="Audit log" description="Only owners can view the audit log." />;
  const pages = data ? Math.max(1, Math.ceil(data.total / PER_PAGE)) : 1;

  return (
    <>
      <PageTitle title="Audit log" description="Every sign-in attempt and change made in the admin panel, newest first." />
      {error && (
        <p role="alert" className="bg-danger/10 text-danger mb-6 p-3 text-sm">
          {error}
        </p>
      )}
      <div className="rounded-card shadow-card overflow-x-auto bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand label-caps text-muted">
            <tr>
              <th scope="col" className="p-3">
                When
              </th>
              <th scope="col" className="p-3">
                Who
              </th>
              <th scope="col" className="p-3">
                Action
              </th>
              <th scope="col" className="p-3">
                Details
              </th>
              <th scope="col" className="p-3">
                IP
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {data?.items.map((e) => (
              <tr key={e.id}>
                <td className="text-muted p-3 whitespace-nowrap">{dateFmt.format(new Date(e.createdAt))}</td>
                <td className="p-3">{e.adminEmail || "—"}</td>
                <td className="p-3 font-mono text-xs">{e.action}</td>
                <td className="text-muted p-3 font-mono text-xs break-all">{Object.keys(e.data).length ? JSON.stringify(e.data) : ""}</td>
                <td className="text-muted p-3 text-xs">{e.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav aria-label="Audit pages" className="mt-4 flex items-center gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="underline disabled:opacity-40">
          Newer
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="underline disabled:opacity-40">
          Older
        </button>
      </nav>
    </>
  );
}
