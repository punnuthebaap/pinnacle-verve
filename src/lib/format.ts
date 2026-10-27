const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrExact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Formats integer paise as rupees, e.g. 1299900 → "₹12,999". Shows paise only when non-zero. */
export function formatPaise(paise: number): string {
  return paise % 100 === 0 ? inr.format(paise / 100) : inrExact.format(paise / 100);
}

/** Whole-percent discount between MRP and price (0 when no discount). */
export function discountPercent(pricePaise: number, mrpPaise: number): number {
  if (mrpPaise <= pricePaise || mrpPaise === 0) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}
