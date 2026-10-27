import { describe, expect, it } from "vitest";
import { findVariant, priceFor } from "./variant";

const v = (id: string, options: Record<string, string>, pricePaise: number) => ({ id, sku: id, options, pricePaise, mrpPaise: pricePaise, inStock: true });

const variants = [v("a", { size: "m", finish: "brass" }, 100), v("b", { size: "l", finish: "brass" }, 200), v("c", { size: "l", finish: "noir" }, 210)];

describe("variant selection", () => {
  it("finds the exact combination", () => {
    expect(findVariant(variants, { size: "l", finish: "noir" })?.id).toBe("c");
    expect(findVariant(variants, { size: "m", finish: "noir" })).toBeUndefined();
  });
  it("prices an option given the other choices", () => {
    expect(priceFor(variants, { size: "m", finish: "brass" }, "size", "l")).toBe(200);
  });
});
