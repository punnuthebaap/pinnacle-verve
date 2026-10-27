import { describe, expect, it } from "vitest";
import { discountPercent, formatPaise } from "./format";

describe("formatPaise", () => {
  it("formats whole rupees in Indian grouping", () => {
    expect(formatPaise(1_299_900)).toBe("₹12,999");
    expect(formatPaise(10_000_000)).toBe("₹1,00,000");
  });
  it("shows paise only when present", () => {
    expect(formatPaise(198_290)).toBe("₹1,982.9");
  });
});

describe("discountPercent", () => {
  it("rounds to whole percent", () => {
    expect(discountPercent(1_849_900, 2_200_000)).toBe(16);
  });
  it("is zero without a markdown", () => {
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100, 0)).toBe(0);
  });
});
