import { describe, expect, it } from "vitest";
import { whatsappHref } from "./contact";

describe("whatsappHref", () => {
  it("drops the plus sign and separators", () => {
    expect(whatsappHref("+918084047949")).toBe("https://wa.me/918084047949");
  });
});
