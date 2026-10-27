import { describe, expect, it } from "vitest";
import { activeRefinements, listingHref, parseListing, toggleFilter } from "./listing-params";

describe("activeRefinements", () => {
  it("lists facet, price and stock refinements with removal links", () => {
    const q = parseListing("mirrors", { filter: "shape:organic", maxPrice: "20000", inStock: "true" });
    const chips = activeRefinements(q, new Map([["shape:organic", "Organic"]]), (n) => `₹${n}`);
    expect(chips.map((c) => c.label)).toEqual(["Organic", "Under ₹20000", "In Stock"]);
    expect(chips[1].href).toBe("/collections/mirrors?filter=shape%3Aorganic&inStock=true");
  });
});

describe("parseListing", () => {
  it("keeps valid params and drops junk", () => {
    const q = parseListing("mirrors", { filter: ["shape:organic", "bad filter", "shape:organic"], sort: "nope", page: "-3" });
    expect(q).toMatchObject({ filter: ["shape:organic"], sort: undefined, page: 1 });
  });
});

describe("listingHref / toggleFilter", () => {
  const q = parseListing("mirrors", { filter: "shape:organic", page: "3" });

  it("omits defaults", () => {
    expect(listingHref(parseListing("mirrors", {}))).toBe("/collections/mirrors");
  });
  it("adds a filter and resets to page 1", () => {
    expect(toggleFilter(q, "material", "brass")).toBe("/collections/mirrors?filter=material%3Abrass&filter=shape%3Aorganic");
  });
  it("removes an active filter", () => {
    expect(toggleFilter(q, "shape", "organic")).toBe("/collections/mirrors");
  });
  it("single-select facets replace the previous value", () => {
    expect(toggleFilter(q, "shape", "arch", true)).toBe("/collections/mirrors?filter=shape%3Aarch");
  });
});
