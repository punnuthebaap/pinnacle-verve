import { describe, expect, it } from "vitest";
import { paiseToRupees, rupeesToPaise, skuFragment, slugify } from "./format";

describe("money", () => {
  it("parses rupee input to integer paise without float error", () => {
    expect(rupeesToPaise("12,999")).toBe(1_299_900);
    expect(rupeesToPaise("₹ 0.29")).toBe(29);
    expect(rupeesToPaise("12999.5")).toBe(1_299_950);
    expect(rupeesToPaise("1.005")).toBeNull();
    expect(rupeesToPaise("-5")).toBeNull();
    expect(rupeesToPaise("abc")).toBeNull();
  });
  it("round-trips", () => {
    for (const p of [100, 1_299_900, 1_299_950, 29]) expect(rupeesToPaise(paiseToRupees(p))).toBe(p);
  });
});

describe("slugify / skuFragment", () => {
  it("produces API-valid slugs", () => {
    expect(slugify('Luna Stem Sconce — 12"')).toBe("luna-stem-sconce-12");
    expect(slugify("  Crème Brûlée  ")).toBe("creme-brulee");
  });
  it("produces SKU fragments", () => {
    expect(skuFragment("Brushed Brass")).toBe("BRUSHED-BRAS");
  });
});
