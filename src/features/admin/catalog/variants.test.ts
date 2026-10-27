import { describe, expect, it } from "vitest";
import { comboKey, combinations, suggestSku } from "./variants";

const options = [
  {
    code: "size",
    name: "Size",
    kind: "chip" as const,
    values: [
      { code: "m", label: "Medium" },
      { code: "l", label: "Large" },
    ],
  },
  {
    code: "finish",
    name: "Finish",
    kind: "swatch" as const,
    values: [
      { code: "brass", label: "Brass" },
      { code: "noir", label: "Noir" },
      { code: "gold", label: "Gold" },
    ],
  },
];

describe("variant helpers", () => {
  it("builds every combination", () => {
    const all = combinations(options);
    expect(all).toHaveLength(6);
    expect(all[0]).toEqual({ size: "m", finish: "brass" });
    expect(new Set(all.map(comboKey)).size).toBe(6);
  });
  it("a product without options has one empty combination", () => {
    expect(combinations([])).toEqual([{}]);
  });
  it("combo keys ignore key order", () => {
    expect(comboKey({ a: "1", b: "2" })).toBe(comboKey({ b: "2", a: "1" }));
  });
  it("suggests readable SKUs", () => {
    expect(suggestSku("Luna", options, { size: "l", finish: "noir" })).toBe("LUNA-LARGE-NOIR");
  });
});
