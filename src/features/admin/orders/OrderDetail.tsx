"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { PageTitle } from "../AdminShell";
import { can, useAdmin } from "../session";
import { ConfirmDialog, Field, Modal, NoticeBar, Panel, Select, TextArea, type Notice } from "../ui";
import { ATTENTION, dateTime, describeEvent, FULFILMENT, isDispatched, nextSteps, ORDER_STATUS, PAYMENT_STATUS } from "./labels";

type AdminOrder = Schemas["AdminOrder"];
type Result = { data?: AdminOrder; error?: unknown };
type Dialog = null | "cancel" | "refund" | "reinstate";

const PAYMENT_METHOD: Record<Schemas["PaymentMethod"], string> = { upi: "UPI", card: "Card", netbanking: "Net banking", emi: "EMI", cod: "Cash on delivery" };

export function OrderDetail({ orderRef }: { orderRef: string }) {
  const { me } = useAdmin();
  const [o, setO] = useState<AdminOrder | null>(null);
  const [missing, setMissing] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/orders/{ref}", { params: { path: { ref: orderRef } } }).then(({ data, response }) => {
      if (cancelled) return;
      if (data) setO(data);
      if (response.status === 404) setMissing(true);
    });
    return () => {
      cancelled = true;
    };
  }, [orderRef]);

  if (!can(me.role, "orders")) return <PageTitle title="Order" description="Your role doesn't include order management." />;
  if (missing) return <PageTitle title="Order not found" />;
  if (!o) return <p className="text-muted text-sm">Loading…</p>;

  const path = { params: { path: { ref: orderRef } } };
  /** Runs an order action; returns whether it succeeded so dialogs can stay open on errors. */
  async function act(run: () => Promise<Result>, ok: string): Promise<boolean> {
    setBusy(true);
    const { data, error } = await run();
    setBusy(false);
    if (!data) {
      setNotice({ kind: "error", text: problemMessage(error) });
      return false;
    }
    setO(data);
    setNotice({ kind: "ok", text: ok });
    setDialog(null);
    return true;
  }

  const order = o.order;
  const a = order.shippingAddress;
  const canCancel = order.status !== "cancelled" && !isDispatched(order.fulfilmentStatus);

  return (
    <>
      <Link href="/admin/orders" className="text-muted text-xs hover:underline">
        ← Orders
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={`Order ${order.ref}`} description={`Placed ${dateTime.format(new Date(order.createdAt))} · ${order.email}`} />
        {canCancel && (
          <Button variant="secondary" onClick={() => setDialog("cancel")}>
            Cancel order
          </Button>
        )}
      </div>
      <dl className="mb-4 flex flex-wrap gap-2 text-sm">
        <Chip label="Order">{ORDER_STATUS[order.status]}</Chip>
        <Chip label="Payment">{PAYMENT_STATUS[order.paymentStatus]}</Chip>
        <Chip label="Fulfilment">{FULFILMENT[order.fulfilmentStatus]}</Chip>
      </dl>
      <div className="sticky top-0 z-10">
        <NoticeBar notice={notice} />
      </div>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          {o.attention && (
            <section aria-labelledby="attention-title" className="rounded-card border-danger/40 bg-danger/5 flex flex-col gap-3 border p-6">
              <h2 id="attention-title" className="font-display text-h3 text-danger">
                {ATTENTION[o.attention].title}
              </h2>
              <p className="text-body text-sm">{ATTENTION[o.attention].body}</p>
              <div className="flex flex-wrap gap-2">
                {o.attention === "late_capture" && (
                  <Button onClick={() => setDialog("reinstate")} disabled={busy}>
                    Reinstate order
                  </Button>
                )}
                <Button variant={o.attention === "late_capture" ? "secondary" : "primary"} onClick={() => setDialog("refund")} disabled={busy}>
                  Record refund
                </Button>
              </div>
            </section>
          )}

          {order.status === "placed" && nextSteps(order.fulfilmentStatus).length + (isDispatched(order.fulfilmentStatus) ? 1 : 0) > 0 && (
            <FulfilmentForm
              key={`${order.fulfilmentStatus}-${order.tracking?.number ?? ""}`}
              order={order}
              busy={busy}
              onSubmit={(body) =>
                act(
                  () => api.POST("/admin/orders/{ref}/fulfilment", { ...path, body }),
                  body.status === order.fulfilmentStatus ? "Tracking updated." : `Marked as ${FULFILMENT[body.status].toLowerCase()}.`,
                )
              }
            />
          )}

          <Panel title="Items">
            <ul className="divide-line flex flex-col divide-y">
              {order.items.map((i) => (
                <li key={i.sku} className="flex items-center gap-4 py-3">
                  <span className="rounded-card bg-sand relative size-14 shrink-0 overflow-hidden">
                    {i.image.url && <Image src={i.image.url} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <span className="flex-1 text-sm">
                    <span className="block font-medium">{i.productName}</span>
                    <span className="text-2xs text-muted">
                      {i.variantLabel} · SKU {i.sku} · {formatPaise(i.unitPricePaise)} × {i.quantity}
                    </span>
                  </span>
                  <span className="text-sm">{formatPaise(i.lineTotalPaise)}</span>
                </li>
              ))}
            </ul>
            {order.addons.length > 0 && (
              <ul className="text-sm">
                {order.addons.map((ad) => (
                  <li key={ad.code} className="flex justify-between">
                    <span>{ad.name}</span>
                    <span>{formatPaise(ad.pricePaise)}</span>
                  </li>
                ))}
              </ul>
            )}
            <dl className="border-line grid grid-cols-[1fr_auto] gap-1 border-t pt-3 text-sm">
              <dt>Subtotal</dt>
              <dd>{formatPaise(order.totals.subtotalPaise)}</dd>
              {order.totals.discountPaise > 0 && (
                <>
                  <dt>Discount</dt>
                  <dd>−{formatPaise(order.totals.discountPaise)}</dd>
                </>
              )}
              <dt>Shipping</dt>
              <dd>{order.totals.shippingPaise ? formatPaise(order.totals.shippingPaise) : "Free"}</dd>
              {order.totals.addonsPaise > 0 && (
                <>
                  <dt>Add-ons</dt>
                  <dd>{formatPaise(order.totals.addonsPaise)}</dd>
                </>
              )}
              <dt className="font-medium">Total</dt>
              <dd className="font-medium">{formatPaise(order.totals.totalPaise)}</dd>
              <dt className="text-muted text-xs">GST included</dt>
              <dd className="text-muted text-xs">{formatPaise(order.totals.taxIncludedPaise)}</dd>
            </dl>
          </Panel>

          <Timeline order={o} busy={busy} onNote={(text) => act(() => api.POST("/admin/orders/{ref}/notes", { ...path, body: { text } }), "Note added.")} />
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Customer">
            <address className="text-sm not-italic">
              <span className="block font-medium">{a.fullName}</span>
              {a.line1}
              {a.line2 && <>, {a.line2}</>}
              <br />
              {a.city}, {a.state} {a.pincode}
              <br />
              <a href={`tel:${a.phone}`} className="underline">
                {a.phone}
              </a>
              <br />
              <a href={`mailto:${order.email}`} className="underline">
                {order.email}
              </a>
            </address>
            {order.gstin && <p className="text-sm">GSTIN {order.gstin}</p>}
            {order.notes && (
              <div>
                <p className="label-caps text-muted">Customer instructions</p>
                <p className="text-sm whitespace-pre-line">{order.notes}</p>
              </div>
            )}
          </Panel>
          <Panel title="Payment">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm break-all">
              <dt className="text-muted">Method</dt>
              <dd>{PAYMENT_METHOD[order.paymentMethod]}</dd>
              <dt className="text-muted">Amount</dt>
              <dd>{formatPaise(o.payment.amountPaise)}</dd>
              <dt className="text-muted">Gateway</dt>
              <dd>
                {o.payment.provider} · {o.payment.status}
              </dd>
              <dt className="text-muted">Gateway order</dt>
              <dd>{o.payment.providerOrderId}</dd>
              {o.payment.providerPaymentId && (
                <>
                  <dt className="text-muted">Payment ID</dt>
                  <dd>{o.payment.providerPaymentId}</dd>
                </>
              )}
            </dl>
          </Panel>
        </div>
      </div>

      {dialog === "cancel" && (
        <ReasonDialog
          title={`Cancel order ${order.ref}?`}
          intro={
            order.paymentStatus === "paid"
              ? "Stock is released. The order then needs a refund: issue it in the payment gateway and record it here."
              : "Stock is released and the order can no longer be paid. A payment that still arrives is flagged for follow-up."
          }
          label="Reason"
          minLength={3}
          submitLabel="Cancel order"
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={({ text }) => act(() => api.POST("/admin/orders/{ref}/cancel", { ...path, body: { reason: text } }), "Order cancelled.")}
        />
      )}
      {dialog === "refund" && (
        <ReasonDialog
          title="Record refund"
          intro={`Refund ${formatPaise(o.payment.amountPaise)} in full in the payment gateway first, then enter its refund reference.`}
          label="Gateway refund reference"
          minLength={3}
          withNote
          submitLabel="Record refund"
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={({ text, note }) =>
            act(() => api.POST("/admin/orders/{ref}/refund", { ...path, body: { reference: text, note: note || undefined } }), "Refund recorded.")
          }
        />
      )}
      {dialog === "reinstate" && (
        <ConfirmDialog
          title="Reinstate this order?"
          body="The stock is reserved again and the order is placed as paid. If any item is out of stock, nothing changes and you can record a refund instead."
          confirmLabel="Reinstate order"
          onClose={() => setDialog(null)}
          onConfirm={() => void act(() => api.POST("/admin/orders/{ref}/reinstate", path), "Order reinstated.")}
        />
      )}
    </>
  );
}

function Chip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-pill bg-sand flex gap-1.5 px-3 py-1">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

// Targets the API accepts (an order can never be moved back to "unfulfilled").
type Step = Exclude<Schemas["FulfilmentStatus"], "unfulfilled">;
type FulfilmentBody = { status: Step; carrier?: string; trackingNumber?: string; note?: string };

function FulfilmentForm({ order, busy, onSubmit }: { order: Schemas["Order"]; busy: boolean; onSubmit: (b: FulfilmentBody) => Promise<boolean> }) {
  const current = order.fulfilmentStatus;
  // Once dispatched, the current step stays selectable so tracking can be corrected.
  const options = [...(isDispatched(current) ? [current] : []), ...nextSteps(current)] as Step[];
  const [status, setStatus] = useState<Step>(options[isDispatched(current) && nextSteps(current).length ? 1 : 0]);
  const [carrier, setCarrier] = useState(order.tracking?.carrier ?? "");
  const [number, setNumber] = useState(order.tracking?.number ?? "");
  const [note, setNote] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    void onSubmit({
      status,
      ...(isDispatched(status) ? { carrier: carrier.trim(), trackingNumber: number.trim() } : {}),
      note: note.trim() || undefined,
    });
  }

  return (
    <Panel title="Fulfilment" description={`Currently: ${FULFILMENT[current]}. Status only moves forward; skipping steps is allowed.`}>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <Select label="New status" value={status} onChange={(e) => setStatus(e.target.value as Step)}>
          {options.map((s) => (
            <option key={s} value={s}>
              {s === current ? `${FULFILMENT[s]} (update tracking)` : FULFILMENT[s]}
            </option>
          ))}
        </Select>
        <Field label="Note for the timeline" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
        {isDispatched(status) && (
          <>
            <Field label="Carrier" value={carrier} maxLength={80} onChange={(e) => setCarrier(e.target.value)} hint="Shown to the customer" />
            <Field label="Tracking number" value={number} maxLength={80} onChange={(e) => setNumber(e.target.value)} />
          </>
        )}
        <Button type="submit" disabled={busy} className="w-fit sm:col-span-2">
          {status === current ? "Update tracking" : `Mark as ${FULFILMENT[status].toLowerCase()}`}
        </Button>
      </form>
    </Panel>
  );
}

function Timeline({ order, busy, onNote }: { order: AdminOrder; busy: boolean; onNote: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState("");
  return (
    <Panel title="Timeline" description="Newest first. Notes are internal and never shown to the customer.">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await onNote(text.trim())) setText("");
        }}
        className="flex flex-col gap-2"
      >
        <TextArea label="Internal note" rows={2} minLength={2} maxLength={2000} required value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" variant="quiet" disabled={busy} className="w-fit">
          Add note
        </Button>
      </form>
      <ol className="border-line flex flex-col gap-3 border-l pl-4">
        {[...order.events].reverse().map((e) => (
          <li key={e.id} className="text-sm">
            <span className={e.type === "note" ? "whitespace-pre-line italic" : ""}>{describeEvent(e)}</span>
            <span className="text-2xs text-muted block">
              {dateTime.format(new Date(e.createdAt))} · {e.adminName ?? "System"}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function ReasonDialog({
  title,
  intro,
  label,
  minLength,
  withNote,
  submitLabel,
  busy,
  onClose,
  onSubmit,
}: {
  title: string;
  intro: string;
  label: string;
  minLength: number;
  withNote?: boolean;
  submitLabel: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (v: { text: string; note: string }) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-body text-sm">{intro}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSubmit({ text: text.trim(), note: note.trim() });
        }}
        className="flex flex-col gap-3"
      >
        <Field label={label} required minLength={minLength} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
        {withNote && <Field label="Note" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Back
          </Button>
          <Button type="submit" disabled={busy}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
