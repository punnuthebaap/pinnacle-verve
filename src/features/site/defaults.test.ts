import { describe, expect, it } from "vitest";
import { parseBody } from "./defaults";

describe("parseBody", () => {
  it("splits headings, paragraphs and lists", () => {
    expect(parseBody("## What we collect\r\n\r\nYour email and\naddress.\n\n- Orders\n- Newsletter\n\n## Contact\nWrite to us.")).toEqual([
      { kind: "heading", text: "What we collect" },
      { kind: "paragraph", text: "Your email and address." },
      { kind: "list", items: ["Orders", "Newsletter"] },
      { kind: "heading", text: "Contact" },
      { kind: "paragraph", text: "Write to us." },
    ]);
  });

  it("treats markup-looking text as text", () => {
    expect(parseBody("<script>alert(1)</script>")).toEqual([{ kind: "paragraph", text: "<script>alert(1)</script>" }]);
    expect(parseBody("")).toEqual([]);
  });
});
