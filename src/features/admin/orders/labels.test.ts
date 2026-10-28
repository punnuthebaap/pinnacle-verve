import { describe, expect, it } from "vitest";
import { describeEvent, isDispatched, nextSteps } from "./labels";

describe("nextSteps", () => {
  it("only offers later steps", () => {
    expect(nextSteps("unfulfilled")).toEqual(["preparing", "in_transit", "delivered", "installed"]);
    expect(nextSteps("delivered")).toEqual(["installed"]);
    expect(nextSteps("installed")).toEqual([]);
  });
});

describe("isDispatched", () => {
  it("starts at in transit", () => {
    expect(isDispatched("preparing")).toBe(false);
    expect(isDispatched("in_transit")).toBe(true);
    expect(isDispatched("installed")).toBe(true);
  });
});

describe("describeEvent", () => {
  it("describes fulfilment with tracking and note", () => {
    expect(describeEvent({ type: "fulfilment_in_transit", data: { carrier: "Delhivery", trackingNumber: "DL1", note: "Fragile" } })).toBe(
      "Fulfilment: In transit · Delhivery DL1 · Fragile",
    );
    expect(describeEvent({ type: "fulfilment_preparing", data: {} })).toBe("Fulfilment: Preparing & crating");
  });

  it("describes staff actions", () => {
    expect(describeEvent({ type: "order_cancelled", data: { reason: "Duplicate" } })).toBe("Cancelled: Duplicate");
    expect(describeEvent({ type: "refund_recorded", data: { reference: "rfnd_1" } })).toBe("Refund recorded (reference rfnd_1)");
    expect(describeEvent({ type: "note", data: { text: "Call before delivery" } })).toBe("Call before delivery");
  });

  it("falls back to a readable type", () => {
    expect(describeEvent({ type: "something_new", data: {} })).toBe("something new");
  });
});
