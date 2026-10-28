import type { Schemas } from "@/lib/api/client";
import { formatPaise } from "@/lib/format";

/** Server-computed totals. The client never calculates money. */
export function CartSummary({ totals, addons = [] }: { totals: Schemas["Totals"]; addons?: Schemas["Addon"][] }) {
  return (
    <dl className="flex flex-col gap-1.5 text-xs leading-[1.125rem]">
      <Row label="Subtotal" value={formatPaise(totals.subtotalPaise)} />
      {totals.discountPaise > 0 && <Row label="Collector discount" value={`−${formatPaise(totals.discountPaise)}`} accent />}
      {addons.map((a) => (
        <Row key={a.code} label={a.name} value={formatPaise(a.pricePaise)} />
      ))}
      <Row
        label="Transit crating & shipping"
        value={totals.shippingPaise === 0 ? "Free (Pan-India)" : formatPaise(totals.shippingPaise)}
        accent={totals.shippingPaise === 0}
      />
      <Row label="GST included" value={formatPaise(totals.taxIncludedPaise)} />
      <div className="border-line mt-2 flex items-baseline justify-between border-t pt-3">
        <dt className="font-display text-ink text-xl">Total payable</dt>
        <dd className="text-ink text-2xl font-semibold">{formatPaise(totals.totalPaise)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={accent ? "text-bronze font-medium" : "text-ink"}>{value}</dd>
    </div>
  );
}
