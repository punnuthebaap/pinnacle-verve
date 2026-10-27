"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage } from "@/lib/api/client";
import { safeNext } from "./session";

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await api.POST("/admin/session", { body: { email: String(fd.get("email")), password: String(fd.get("password")) } });
    setBusy(false);
    if (error) {
      setError(problemMessage(error));
      return;
    }
    router.replace(next);
  }

  return (
    <form onSubmit={onSubmit} className="rounded-card shadow-card flex w-full max-w-sm flex-col gap-5 bg-white p-8" aria-labelledby="login-title">
      <div>
        <p className="font-display text-h3 tracking-[0.1em] uppercase">Pinnacle Verve</p>
        <h1 id="login-title" className="label-caps text-gold">
          Atelier admin
        </h1>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="label-caps text-muted">Email</span>
        <input name="email" type="email" required autoComplete="username" className="bg-sand h-[3rem] px-4 text-sm" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="label-caps text-muted">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="bg-sand h-[3rem] px-4 text-sm" />
      </label>
      {error && (
        <p role="alert" className="bg-danger/10 text-danger p-3 text-sm">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
