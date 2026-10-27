/** "12,999.50" / "12999.5" → 1299950 paise. Returns null for anything that isn't a positive amount. */
export function rupeesToPaise(input: string): number | null {
  const s = input.replace(/[₹,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

/** 1299950 → "12999.50"; whole rupees render without decimals ("12999"). */
export function paiseToRupees(paise: number): string {
  const whole = Math.floor(paise / 100);
  const frac = paise % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, "0")}`;
}

/** "Luna Stem Sconce — 12\"" → "luna-stem-sconce-12" (matches the API's slug pattern). */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** "Brushed Brass" → "BRUSHED-BRASS" style SKU fragment. */
export function skuFragment(input: string): string {
  return slugify(input).toUpperCase().slice(0, 12);
}
