"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { api, type Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";
import { useCart } from "./CartProvider";
import { CartSummary } from "./CartSummary";

/** Full bag page (Figma "Shopping Bag" frame behind the drawer). "Save to vault" needs the wishlist (M5). */
export function CartPageView() {
  const { cart, error } = useCart();
  if (!cart) return <div className="page-frame h-96 animate-pulse py-12" aria-busy="true" />;

  if (cart.items.length === 0) {
    return (
      <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-16">
        <h1 className="font-display text-h1 text-ink">Your bag is empty.</h1>
        <p className="text-body text-sm">Discover sculpted mirrors and artisanal luminaires for your sanctuary.</p>
        <Link href="/collections" className={buttonClass({})}>
          Explore collections
        </Link>
      </section>
    );
  }

  return (
    <div className="page-frame grid gap-10 py-12 lg:grid-cols-[1fr_calc(var(--spacing)*95)]">
      <div className="flex flex-col gap-8">
        <header>
          <h1 className="font-display text-h1 text-ink">Your Curated Sanctuary</h1>
          <p className="text-muted text-sm">Each piece is framed and inspected in our atelier prior to custom timber-crating.</p>
        </header>
        <BagItems items={cart.items} />
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <InstallationNotes initial={cart.notes} />
        <Enhancements selected={cart.addons} />
      </div>
      <aside className="flex h-fit flex-col gap-5 lg:sticky lg:top-32" aria-label="Order summary">
        <div className="shadow-card flex flex-col gap-5 bg-white p-6">
          <h2 className="font-display text-h3 text-ink">Order summary</h2>
          <CartSummary totals={cart.totals} addons={cart.addons} />
          <Link href="/checkout" className={buttonClass({ size: "lg", className: "w-full" })}>
            Proceed to secure checkout — {formatPaise(cart.totals.totalPaise)}
          </Link>
        </div>
        <div className="rounded-card bg-sand flex gap-3 p-4">
          <Image src="/icons/check-circle.svg" alt="" width={15} height={17} />
          <p className="text-muted text-xs">
            <span className="text-ink block text-sm">7-Day In-Home Sanctuary Trial</span>
            Doorstep inspection upon arrival
          </p>
        </div>
      </aside>
    </div>
  );
}

function BagItems({ items }: { items: Schemas["CartItem"][] }) {
  const { busy, update, remove } = useCart();
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id} className="rounded-card shadow-card flex gap-5 bg-white p-5">
          <Link href={`/products/${item.productSlug}`} className="rounded-card bg-sand relative size-30 shrink-0 overflow-hidden">
            {item.image.url && <Image src={item.image.url} alt={item.image.alt} fill sizes="120px" className="object-cover" />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                {item.eyebrow && <p className="label-caps text-gold">{item.eyebrow}</p>}
                <h2 className="font-display text-h3 text-ink">
                  <Link href={`/products/${item.productSlug}`} className="hover:underline">
                    {item.productName}
                  </Link>
                </h2>
                {item.variantLabel && <p className="text-muted text-xs">{item.variantLabel}</p>}
              </div>
              <p className="text-right">
                <span className="text-ink block text-xl font-semibold">{formatPaise(item.lineTotalPaise)}</span>
                <span className="text-2xs text-muted">Incl. GST</span>
              </p>
            </div>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
              <QuantityStepper
                label={`Quantity for ${item.productName}`}
                value={item.quantity}
                max={item.maxQuantity}
                disabled={busy}
                onChange={(q) => update(item.id, q)}
              />
              <button
                type="button"
                onClick={() => remove(item.id)}
                disabled={busy}
                className="text-muted hover:text-ink text-xs underline-offset-4 hover:underline"
              >
                Remove<span className="sr-only"> {item.productName}</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

const NOTES_MAX = 1000;

/** Saved to the cart on blur so the instructions reach the order without retyping at checkout. */
function InstallationNotes({ initial }: { initial: string }) {
  const { setNotes } = useCart();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(true);
  return (
    <section className="rounded-card bg-sand flex flex-col gap-3 p-6" aria-labelledby="notes-title">
      <h2 id="notes-title" className="font-display text-h3 text-ink">
        Bespoke Wall &amp; Installation Instructions
      </h2>
      <label htmlFor="cart-notes" className="text-body text-xs">
        Mention specific wall substrates (drywall, exposed brick, Italian marble), desired mounting orientation, or access lift restrictions for our white-glove
        handlers.
      </label>
      <textarea
        id="cart-notes"
        rows={3}
        maxLength={NOTES_MAX}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(false);
        }}
        onBlur={async () => {
          if (saved) return;
          await setNotes(value);
          setSaved(true);
        }}
        placeholder="e.g. Master suite wall has fluted wood paneling; please include heavy-duty toggle anchors."
        className="text-ink placeholder:text-muted bg-white px-4 py-3 text-sm"
      />
      <p className="text-2xs text-muted" aria-live="polite">
        {[saved ? (value ? "Saved to your bag" : "") : "Unsaved — click outside the box to save", `${value.length}/${NOTES_MAX}`].filter(Boolean).join(" · ")}
      </p>
    </section>
  );
}

function Enhancements({ selected }: { selected: Schemas["Addon"][] }) {
  const { setAddons, busy } = useCart();
  const [addons, setList] = useState<Schemas["Addon"][]>([]);
  useEffect(() => {
    let cancelled = false;
    api.GET("/addons").then(({ data }) => !cancelled && data && setList(data.items));
    return () => {
      cancelled = true;
    };
  }, []);
  if (addons.length === 0) return null;
  const codes = selected.map((a) => a.code);
  return (
    <section className="flex flex-col gap-4" aria-labelledby="enhance-title">
      <div className="flex items-baseline justify-between">
        <h2 id="enhance-title" className="font-display text-h3 text-ink">
          Atelier Enhancements
        </h2>
        <span className="label-caps text-gold">Optional services</span>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {addons.map((a) => {
          const on = codes.includes(a.code);
          return (
            <li key={a.code} className="rounded-card shadow-chip flex items-center gap-4 bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="text-ink text-sm font-medium">{a.name}</p>
                <p className="text-2xs text-muted">{a.description}</p>
                <p className="text-ink text-sm font-semibold">{formatPaise(a.pricePaise)}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                aria-pressed={on}
                aria-label={`${on ? "Remove" : "Add"} ${a.name}`}
                onClick={() => setAddons(on ? codes.filter((c) => c !== a.code) : [...codes, a.code])}
                className={`rounded-pill label-caps min-h-[2.75rem] px-4 ${on ? "bg-ink text-canvas" : "bg-sand text-ink hover:bg-stone"}`}
              >
                {on ? "Added ✓" : "+ Add"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
