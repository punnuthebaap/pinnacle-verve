import { describe, expect, it } from "vitest";
import { listingHref, parseListing, toggleFilter } from "./listing-params";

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
