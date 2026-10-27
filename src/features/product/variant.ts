import type { ProductDetail } from "@/lib/api/client";

type Variant = ProductDetail["variants"][number];

/** Finds the variant matching every selected option; undefined if the combination doesn't exist. */
export function findVariant(variants: Variant[], selected: Record<string, string>): Variant | undefined {
  return variants.find((v) => Object.entries(selected).every(([k, val]) => v.options[k] === val));
}

/** Initial selection = the default variant's options. */
export function initialSelection(product: ProductDetail): Record<string, string> {
  const def = product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0];
  return { ...(def?.options ?? {}) };
}

/** Lowest-position variant that matches `code=value` with the other current choices, used for chip prices. */
export function priceFor(variants: Variant[], selected: Record<string, string>, code: string, value: string): number | undefined {
  return findVariant(variants, { ...selected, [code]: value })?.pricePaise;
}
