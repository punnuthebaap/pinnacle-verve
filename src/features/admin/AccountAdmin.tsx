"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { useAdmin } from "./session";

export function AccountAdmin() {
  const { me } = useAdmin();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const next = String(fd.get("newPassword"));
    if (next !== String(fd.get("confirm"))) {
      setMessage({ kind: "error", text: "The new passwords don't match." });
      return;
    }
    const { error } = await api.PUT("/admin/me/password", { body: { currentPassword: String(fd.get("currentPassword")), newPassword: next } });
    if (error) {
      setMessage({ kind: "error", text: problemMessage(error) });
      return;
    }
    form.reset();
    setMessage({ kind: "ok", text: "Password changed. Your other sessions have been signed out." });
  }

  return (
    <>
      <PageTitle title="My account" description={`${me.name} · ${me.email} · ${me.role}`} />
      <form onSubmit={onSubmit} className="rounded-card shadow-card flex max-w-md flex-col gap-4 bg-white p-6" aria-labelledby="pw-title">
        <h2 id="pw-title" className="font-display text-h3">
          Change password
        </h2>
        {[
          { name: "currentPassword", label: "Current password", auto: "current-password", min: undefined },
          { name: "newPassword", label: "New password (12+ characters)", auto: "new-password", min: 12 },
          { name: "confirm", label: "Confirm new password", auto: "new-password", min: 12 },
        ].map((f) => (
          <label key={f.name} className="flex flex-col gap-1.5">
            <span className="label-caps text-muted">{f.label}</span>
            <input name={f.name} type="password" required minLength={f.min} autoComplete={f.auto} className="bg-sand h-[2.75rem] px-3 text-sm" />
          </label>
        ))}
        {message && (
          <p
            role={message.kind === "error" ? "alert" : "status"}
            className={`p-3 text-sm ${message.kind === "error" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}
          >
            {message.text}
          </p>
        )}
        <Button type="submit" className="w-fit">
          Update password
        </Button>
      </form>
    </>
  );
}
