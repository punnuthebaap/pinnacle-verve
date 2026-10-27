import type { Schemas } from "@/lib/api/client";
import { skuFragment } from "./format";

type Option = Schemas["ProductOption"];

/** Every combination of option values, in option order (cartesian product). */
export function combinations(options: Option[]): Record<string, string>[] {
  return options.reduce<Record<string, string>[]>((acc, o) => acc.flatMap((combo) => o.values.map((v) => ({ ...combo, [o.code]: v.code }))), [{}]);
}

/** Stable key for an option combination, independent of key order. */
export function comboKey(options: Record<string, string>): string {
  return Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join(";");
}

/** Suggested SKU: base + one fragment per option value label, e.g. LUNA-BRUSHED-BRAS. */
export function suggestSku(base: string, options: Option[], combo: Record<string, string>): string {
  const parts = options.map((o) => skuFragment(o.values.find((v) => v.code === combo[o.code])?.label ?? ""));
  return [skuFragment(base), ...parts].filter(Boolean).join("-").slice(0, 64);
}
