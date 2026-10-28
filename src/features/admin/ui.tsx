"use client";

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

// Small form kit shared by admin screens (kept separate from storefront primitives).

const control = "min-h-[2.5rem] w-full bg-sand px-3 py-2 text-sm text-ink placeholder:text-muted user-invalid:outline-2 user-invalid:outline-danger";

export function Field({ label, hint, className = "", ...props }: { label: string; hint?: string } & ComponentProps<"input">) {
  // The hint is linked via aria-describedby so it doesn't become part of the field's accessible name.
  const hintId = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="flex flex-col gap-1">
        <span className="label-caps text-muted">{label}</span>
        <input {...props} aria-describedby={hint ? hintId : undefined} className={control} />
      </label>
      {hint && (
        <span id={hintId} className="text-2xs text-muted">
          {hint}
        </span>
      )}
    </div>
  );
}

export function TextArea({ label, className = "", ...props }: { label: string } & ComponentProps<"textarea">) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="label-caps text-muted">{label}</span>
      <textarea rows={3} {...props} className={control} />
    </label>
  );
}

export function Select({ label, children, className = "", ...props }: { label: string; children: ReactNode } & ComponentProps<"select">) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="label-caps text-muted">{label}</span>
      <select {...props} className={control}>
        {children}
      </select>
    </label>
  );
}

export function Toggle({ label, ...props }: { label: string } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className="flex min-h-[2.5rem] items-center gap-2 text-sm">
      <input type="checkbox" {...props} className="accent-ink size-4" />
      {label}
    </label>
  );
}

export function Panel({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  const id = `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="rounded-card shadow-card flex flex-col gap-4 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={id} className="font-display text-h3">
            {title}
          </h2>
          {description && <p className="text-muted text-xs">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export type Notice = { kind: "ok" | "error"; text: string } | null;

export function NoticeBar({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.kind === "error" ? "alert" : "status"}
      className={`p-3 text-sm ${notice.kind === "error" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}
    >
      {notice.text}
    </p>
  );
}

export function SmallButton({ className = "", ...props }: ComponentProps<"button">) {
  return <button type="button" {...props} className={`rounded-card bg-stone hover:bg-line min-h-[2rem] px-3 text-xs disabled:opacity-40 ${className}`} />;
}

/** Modal dialog, open while mounted. Esc or Cancel calls onClose. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Close on unmount too: Next keeps prior routes mounted (hidden) and an open modal would block the next page.
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} className="shadow-drawer backdrop:bg-ink/50 m-auto w-full max-w-md bg-white p-0">
      <div className="flex flex-col gap-4 p-6">
        <h2 id={titleId} className="font-display text-h3">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="text-body text-sm">{body}</div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
