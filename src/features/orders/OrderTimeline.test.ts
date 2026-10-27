import { describe, expect, it } from "vitest";
import { activeStage } from "./OrderTimeline";

describe("activeStage", () => {
  it("maps fulfilment status to the stage in progress", () => {
    expect(activeStage("unfulfilled")).toBe(1); // paid: authentication done, crating next
    expect(activeStage("preparing")).toBe(1);
    expect(activeStage("in_transit")).toBe(2);
    expect(activeStage("delivered")).toBe(3);
    expect(activeStage("installed")).toBe(4); // all complete
  });
});
