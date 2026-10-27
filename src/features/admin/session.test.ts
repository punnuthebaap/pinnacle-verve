import { describe, expect, it } from "vitest";
import { can, safeNext } from "./session";

describe("admin permissions", () => {
  it("owners can do everything; other roles only their area", () => {
    expect(can("owner", "users")).toBe(true);
    expect(can("catalog", "catalog")).toBe(true);
    expect(can("catalog", "orders")).toBe(false);
    expect(can("orders", "audit")).toBe(false);
  });
});

describe("safeNext", () => {
  it("allows admin paths only", () => {
    expect(safeNext("/admin/users")).toBe("/admin/users");
    expect(safeNext("/admin")).toBe("/admin");
  });
  it("rejects external, protocol-relative and login redirects", () => {
    expect(safeNext("https://evil.example")).toBe("/admin");
    expect(safeNext("//evil.example/admin")).toBe("/admin");
    expect(safeNext("/admin/../checkout")).toBe("/admin");
    expect(safeNext("/admin/login")).toBe("/admin");
    expect(safeNext(null)).toBe("/admin");
  });
});
