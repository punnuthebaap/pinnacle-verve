import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Automated WCAG 2.1 A/AA checks on the key pages. Serious and critical violations fail the run; the
// full list is printed so smaller issues can be reviewed too. (Not a substitute for a manual audit.)

// Known, owner-pending (ROADMAP B12): the brand gold #c5a880 used for small eyebrow text on light
// backgrounds is 2.0–2.3:1 (AA needs 4.5:1). Any other contrast failure still fails the run.
type AxeNode = { any: { data?: { fgColor?: string } | null }[] };
const knownContrast = (n: AxeNode) => n.any.some((c) => c.data?.fgColor === "#c5a880");

async function audit(page: Page, name: string) {
  // Wait for streamed sections so the scan sees the finished page.
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  for (const v of violations) console.log(`[${name}] ${v.impact} ${v.id}: ${v.help} (${v.nodes.length}×) e.g. ${v.nodes[0]?.target.join(" ")}`);
  const blocking = violations
    .map((v) => (v.id === "color-contrast" ? { ...v, nodes: v.nodes.filter((n) => !knownContrast(n)) } : v))
    .filter((v) => (v.impact === "serious" || v.impact === "critical") && v.nodes.length > 0);
  expect(
    blocking.map((v) => `${v.id}: ${v.help}`),
    `${name} has serious accessibility issues`,
  ).toEqual([]);
}

const origin = () => ({ Origin: new URL(test.info().project.use.baseURL ?? "http://localhost:3000").origin });

for (const [name, path] of [
  ["home", "/"],
  ["listing", "/collections/mirrors"],
  ["product", "/products/contour-architectural-vanity-mirror"],
  ["content page", "/transit-insurance"],
  ["admin sign-in", "/admin/login"],
] as const) {
  test(`${name} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await audit(page, name);
  });
}

test("bag and checkout have no serious accessibility violations", async ({ page }) => {
  const product = await (await page.request.get("/api/v1/products/zenith-minimalist-round")).json();
  await page.request.post("/api/v1/cart/items", { data: { variantId: product.defaultVariantId, quantity: 1 }, headers: origin() });
  await page.goto("/cart");
  await audit(page, "bag");
  await page.goto("/checkout");
  await audit(page, "checkout");
});
