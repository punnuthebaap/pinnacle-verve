import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Guard for decision D31: sizing must come from the fluid (vmin) tokens or rem, never hard-coded px
// classes. Visual effects (blur radius, shadow offsets) are exempt.
const ALLOWED = /^(?:[a-z-]+:)*(?:backdrop-blur|blur|shadow)-\[/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : p.endsWith(".tsx") ? [p] : [];
  });
}

describe("fluid sizing", () => {
  it("uses no px arbitrary values in Tailwind classes", () => {
    const offenders = files("src").flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/[\w:-]+-\[[^\]\s]*\dpx[^\]\s]*\]/g)]
        .map((m) => m[0])
        .filter((cls) => !ALLOWED.test(cls))
        .map((cls) => `${f}: ${cls}`),
    );
    expect(offenders).toEqual([]);
  });
});
