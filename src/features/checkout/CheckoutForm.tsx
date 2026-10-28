"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { useCart } from "@/features/cart/CartProvider";
import { CartSummary } from "@/features/cart/CartSummary";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { INDIAN_STATES } from "./indian-states";
import { TestPaymentDialog } from "./TestPaymentDialog";

type Method = Schemas["PaymentMethod"];

// Which methods are enabled comes from the store settings (GET /checkout-options).
const METHODS: { value: Method; label: string; hint: string }[] = [
  { value: "upi", label: "UPI / QR Code", hint: "Google Pay, PhonePe, Paytm, CRED or any UPI handle" },
  { value: "card", label: "Credit or Debit Card", hint: "Visa, Mastercard, RuPay, Amex & Diners with OTP" },
  { value: "netbanking", label: "Net Banking", hint: "HDFC, ICICI, SBI, Axis, Kotak and other Indian banks" },
  { value: "emi", label: "No-Cost EMI & Pay Later", hint: "Across leading Indian credit cards" },
  { value: "cod", label: "Cash on Delivery (COD)", hint: "Coming soon" },
];

const WALL_MOUNT = "white-glove-mount";

/** One-page checkout with three numbered sections (decision D14). All amounts come from the server. */
export function CheckoutForm() {
  const router = useRouter();
  const { cart, setAddons, busy } = useCart();
  const [addons, setAddonList] = useState<Schemas["Addon"][]>([]);
  const [method, setMethod] = useState<Method>("upi");
  const [enabled, setEnabled] = useState<Method[] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Schemas["OrderCreated"] | null>(null);
  // One key per checkout attempt: a double-click or network retry replays the same order.
  const idemKey = useRef<string>("");

  useEffect(() => {
    void api.GET("/addons").then(({ data }) => data && setAddonList(data.items));
    void api.GET("/checkout-options").then(({ data }) => {
      if (!data) return;
      setEnabled(data.paymentMethods);
      setMethod((m) => (data.paymentMethods.includes(m) ? m : (data.paymentMethods[0] ?? m)));
    });
  }, []);

  if (!cart) return <div className="page-frame h-96 animate-pulse py-12" aria-busy="true" />;
  if (cart.items.length === 0 && !pending) {
    return (
      <section className="page-frame flex min-h-[40vh] flex-col items-start justify-center gap-4 py-16">
        <h1 className="font-display text-h1 text-ink">Your bag is empty.</h1>
        <Link href="/collections" className={buttonClass({})}>
          Explore collections
        </Link>
      </section>
    );
  }

  const mount = addons.find((a) => a.code === WALL_MOUNT);
  const mountSelected = cart.addons.some((a) => a.code === WALL_MOUNT);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const s = (k: string) => String(fd.get(k) ?? "").trim();
    idemKey.current ||= crypto.randomUUID().replaceAll("-", "");
    setSubmitting(true);
    setError(null);
    const { data, error } = await api.POST("/orders", {
      params: { header: { "Idempotency-Key": idemKey.current } },
      body: {
        email: s("email"),
        paymentMethod: method,
        gstin: s("gstin") || undefined,
        notes: s("notes") || undefined,
        shippingAddress: {
          fullName: s("fullName"),
          phone: s("phone"),
          line1: s("line1"),
          line2: s("line2") || undefined,
          city: s("city"),
          state: s("state"),
          pincode: s("pincode"),
        },
      },
    });
    setSubmitting(false);
    if (error || !data) {
      setError(problemMessage(error));
      return;
    }
    setPending(data);
  }

  return (
    <div className="bg-canvas">
      <div className="border-line bg-sand border-b">
        <div className="page-frame label-caps text-muted flex h-[3rem] items-center justify-between">
          <Link href="/cart" className="hover:text-ink">
            ← Return to curated bag
          </Link>
          <span className="flex items-center gap-2">
            <Image src="/icons/shield-check.svg" alt="" width={14} height={13} /> Secure encrypted checkout
          </span>
        </div>
      </div>

      <form onSubmit={onSubmit} className="page-frame grid gap-10 py-10 lg:grid-cols-[1fr_calc(var(--spacing)*100)]">
        <div className="flex flex-col gap-10">
          <Step n={1} title="Curated Sanctuary Delivery">
            <div className="shadow-chip grid gap-4 bg-white p-6 sm:grid-cols-2">
              <Field label="Email for order updates" name="email" type="email" autoComplete="email" required className="sm:col-span-2" />
              <Field label="Consignee full name" name="fullName" autoComplete="name" required minLength={2} maxLength={120} />
              <Field
                label="Mobile number (+91)"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                pattern="[6-9][0-9]{9}"
                title="10-digit Indian mobile number"
              />
              <Field
                label="Flat, villa or building"
                name="line1"
                autoComplete="address-line1"
                required
                minLength={3}
                maxLength={200}
                className="sm:col-span-2"
              />
              <Field label="Street & landmark (optional)" name="line2" autoComplete="address-line2" maxLength={200} className="sm:col-span-2" />
              <Field label="City / District" name="city" autoComplete="address-level2" required minLength={2} maxLength={80} />
              <label className="flex flex-col gap-1.5">
                <span className="label-caps text-muted">State</span>
                <select name="state" required autoComplete="address-level1" defaultValue="" className="bg-sand text-ink h-[3rem] px-4 text-sm">
                  <option value="" disabled>
                    Select state
                  </option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
              </label>
              <Field label="PIN code" name="pincode" inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" title="6-digit PIN code" />
              <Field
                label="Business GSTIN (optional)"
                name="gstin"
                maxLength={15}
                pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
                title="15-character GSTIN, e.g. 29AAAAA0000A1Z5"
                placeholder="e.g. 29AAAAA0000A1Z5"
              />
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="label-caps text-muted">Installation notes (optional)</span>
                <textarea
                  name="notes"
                  maxLength={1000}
                  rows={3}
                  defaultValue={cart.notes}
                  placeholder="Wall substrate, access restrictions, preferred timing…"
                  className="bg-sand text-ink px-4 py-3 text-sm"
                />
              </label>
            </div>
          </Step>

          <Step n={2} title="Transit Packaging & Placement">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bg-sand flex flex-col gap-2 p-5">
                <p className="label-caps text-ink flex justify-between">
                  Reinforced timber crating <span className="text-bronze">Complimentary</span>
                </p>
                <p className="text-muted text-xs leading-[1.125rem]">High-density expanded polyethylene foam and zero-deflection timber box.</p>
              </div>
              {mount && (
                <label className="shadow-chip has-[:checked]:ring-ink flex cursor-pointer flex-col gap-2 bg-white p-5 has-[:checked]:ring-2">
                  <span className="label-caps text-ink flex items-center justify-between">
                    {mount.name}
                    <input
                      type="checkbox"
                      checked={mountSelected}
                      disabled={busy}
                      onChange={(e) => {
                        // Keep other add-ons chosen on the bag page (e.g. care kit).
                        const others = cart.addons.map((a) => a.code).filter((c) => c !== WALL_MOUNT);
                        void setAddons(e.target.checked ? [...others, WALL_MOUNT] : others);
                      }}
                      className="accent-ink size-4"
                    />
                  </span>
                  <span className="text-muted text-xs leading-[1.125rem]">{mount.description}</span>
                  <span className="text-ink text-sm font-semibold">+{formatPaise(mount.pricePaise)}</span>
                </label>
              )}
            </div>
          </Step>

          <Step n={3} title="Settlement & Verification">
            <fieldset className="divide-line shadow-chip flex flex-col divide-y bg-white">
              <legend className="sr-only">Payment method</legend>
              {METHODS.map((m) => {
                const available = enabled ? enabled.includes(m.value) : m.value !== "cod";
                return (
                  <label key={m.value} className={`flex items-center gap-4 px-6 py-4 ${available ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.value}
                      checked={method === m.value}
                      disabled={!available}
                      onChange={() => setMethod(m.value)}
                      className="accent-ink size-4"
                    />
                    <span className="flex flex-col">
                      <span className="label-caps text-ink">{m.label}</span>
                      <span className="text-muted text-xs">{available || m.value === "cod" ? m.hint : "Currently unavailable"}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <p className="text-muted text-xs">Test mode: no real payment is taken. You will confirm the simulated gateway outcome in the next step.</p>
          </Step>

          {error && (
            <p role="alert" className="bg-danger/10 text-danger p-4 text-sm">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={submitting || busy} className="w-full">
            {submitting ? "Securing your order…" : `Authenticate & settle ${formatPaise(cart.totals.totalPaise)}`}
          </Button>
        </div>

        <aside className="shadow-card flex h-fit flex-col gap-5 bg-white p-6 lg:sticky lg:top-32">
          <h2 className="font-display text-h3 text-ink">Bag Sanctuary</h2>
          <ul className="flex flex-col gap-3">
            {cart.items.map((i) => (
              <li key={i.id} className="flex gap-3">
                <div className="bg-sand relative size-16 shrink-0 overflow-hidden">
                  {i.image.url && <Image src={i.image.url} alt={i.image.alt} fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <p className="font-display text-ink text-sm">{i.productName}</p>
                  <p className="text-muted">{i.variantLabel}</p>
                  <p className="text-muted">Qty {i.quantity}</p>
                </div>
                <p className="text-sm font-semibold">{formatPaise(i.lineTotalPaise)}</p>
              </li>
            ))}
          </ul>
          <CartSummary totals={cart.totals} addons={cart.addons} />
        </aside>
      </form>

      {pending && (
        <TestPaymentDialog
          order={pending}
          onDone={(ref) => {
            router.push(`/orders/${ref}`);
          }}
        />
      )}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="font-display text-h2 text-ink flex items-center gap-3">
        <span className="bg-ink text-canvas grid size-7 place-items-center rounded-full font-sans text-xs">0{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, className = "", ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="label-caps text-muted">{label}</span>
      <input {...props} className="bg-sand text-ink placeholder:text-muted user-invalid:outline-danger h-[3rem] px-4 text-sm user-invalid:outline-2" />
    </label>
  );
}
