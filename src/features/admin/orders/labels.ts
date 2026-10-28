import type { Schemas } from "@/lib/api/client";

type Fulfilment = Schemas["FulfilmentStatus"];

export const ORDER_STATUS: Record<Schemas["AdminOrderSummary"]["status"], string> = {
  pending_payment: "Awaiting payment",
  placed: "Placed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS: Record<Schemas["AdminOrderSummary"]["paymentStatus"], string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  expired: "Expired",
  refunded: "Refunded",
};

export const FULFILMENT: Record<Fulfilment, string> = {
  unfulfilled: "Not started",
  preparing: "Preparing & crating",
  in_transit: "In transit",
  delivered: "Delivered",
  installed: "Installed",
};

/** Forward-only sequence, mirroring the API (orderadmin.FulfilmentSteps). */
export const FULFILMENT_STEPS: Fulfilment[] = ["unfulfilled", "preparing", "in_transit", "delivered", "installed"];

export const ATTENTION: Record<Schemas["OrderAttention"], { title: string; body: string }> = {
  refund_due: {
    title: "Refund due",
    body: "The order was paid, then cancelled. Refund the full amount in the payment gateway, then record the refund reference here.",
  },
  late_capture: {
    title: "Paid after the order expired",
    body: "The payment arrived after the reservation lapsed and its stock was released. Reinstate the order if stock allows, or refund the payment.",
  },
  amount_mismatch: {
    title: "Captured amount doesn't match",
    body: "The gateway captured a different amount from the order total, so the order wasn't placed. Refund it in the gateway and record the reference here.",
  },
};

export function nextSteps(current: Fulfilment): Fulfilment[] {
  return FULFILMENT_STEPS.slice(FULFILMENT_STEPS.indexOf(current) + 1);
}

/** Whether tracking details apply (the API accepts them from dispatch on). */
export function isDispatched(status: Fulfilment): boolean {
  return FULFILMENT_STEPS.indexOf(status) >= FULFILMENT_STEPS.indexOf("in_transit");
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

function tracking(d: Record<string, unknown>): string {
  const t = [str(d.carrier), str(d.trackingNumber)].filter(Boolean).join(" ");
  return t ? ` · ${t}` : "";
}

/** One-line, human description of a timeline event. */
export function describeEvent(e: Pick<Schemas["AdminOrderEvent"], "type" | "data">): string {
  const d = e.data;
  if (e.type.startsWith("fulfilment_")) {
    const to = e.type.slice("fulfilment_".length) as Fulfilment;
    return `Fulfilment: ${FULFILMENT[to] ?? to}${tracking(d)}${d.note ? ` · ${str(d.note)}` : ""}`;
  }
  switch (e.type) {
    case "order_created":
      return "Order created, awaiting payment";
    case "payment_captured":
      return "Payment captured";
    case "payment_failed":
      return "Payment failed; stock released";
    case "order_expired":
      return "Not paid in time; reservation expired and stock released";
    case "payment_captured_after_expiry":
      return "Payment captured after the order expired";
    case "payment_amount_mismatch":
      return "Gateway captured an amount different from the order total";
    case "tracking_updated":
      return `Tracking updated${tracking(d)}`;
    case "order_cancelled":
      return `Cancelled: ${str(d.reason)}`;
    case "refund_recorded":
      return `Refund recorded (reference ${str(d.reference)})${d.note ? ` · ${str(d.note)}` : ""}`;
    case "order_reinstated":
      return "Order reinstated; stock reserved again";
    case "note":
      return str(d.text);
  }
  return e.type.replaceAll("_", " ");
}

export const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
