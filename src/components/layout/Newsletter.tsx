"use client";

import { useState, type FormEvent } from "react";
import { api, problemMessage } from "@/lib/api/client";

type State = { status: "idle" | "sending" | "done" | "error"; message?: string };

export function Newsletter() {
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setState({ status: "sending" });
    const { error } = await api.POST("/newsletter/subscriptions", { body: { email } });
    setState(error ? { status: "error", message: problemMessage(error) } : { status: "done" });
  }

  return (
    <section aria-labelledby="newsletter-title" className="flex flex-col gap-8 border-b border-line pb-16 lg:flex-row lg:items-end lg:gap-32">
      <div className="flex max-w-xl flex-col gap-2">
        <p className="label-caps text-gold">Collector Circle</p>
        <h2 id="newsletter-title" className="font-display text-h2 leading-9 font-medium tracking-[-0.01em] text-ink">
          Bring More Into Focus.
        </h2>
        <p className="text-sm leading-[1.375rem] text-body">Exclusive previews, interior styling guides, and private collector drops directly to your inbox.</p>
      </div>
      <form onSubmit={onSubmit} className="flex w-full max-w-md flex-1 flex-col gap-2">
        <div className="flex gap-1">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your personal email"
            disabled={state.status === "sending" || state.status === "done"}
            className="min-w-0 flex-1 border border-line-strong bg-white px-4 py-[0.9375rem] text-sm text-ink placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={state.status === "sending" || state.status === "done"}
            className="label-caps bg-ink px-6 text-canvas hover:bg-body disabled:opacity-60"
          >
            {state.status === "sending" ? "Joining…" : "Join Pinnacle"}
          </button>
        </div>
        <p role="status" className="min-h-5 text-xs text-muted">
          {state.status === "done" && "Welcome to the Collector Circle."}
          {state.status === "error" && <span className="text-danger">{state.message}</span>}
        </p>
      </form>
    </section>
  );
}
