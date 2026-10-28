import { expect, test } from "@playwright/test";

test("homepage renders every section with live data", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Reflections & Illuminations/ })).toBeVisible();
  // Live featured price from the API.
  await expect(page.getByRole("link", { name: /Contour Architectural Vanity Mirror.*₹12,999/ })).toBeVisible();

  for (const name of [
    "Two Atelier Disciplines: Sculpted Mirrors & Articulated Luminaires",
    "Most Coveted Signatures",
    "Curate Room by Room",
    "Harmonious Compositions: Mirror & Luminaire Pairings",
    "The Pinnacle Standard",
    "Unsure of the Right Scale for Your Wall?",
    "In Extraordinary Indian Homes",
    "Styled by You Across India",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  // Business WhatsApp number from Admin → Settings.
  await expect(page.getByRole("link", { name: "WhatsApp Floor Stylist" })).toHaveAttribute("href", "https://wa.me/918084047949");
});

test("best-seller tabs switch panels with mouse and keyboard", async ({ page }) => {
  await page.goto("/");
  const lamps = page.getByRole("tab", { name: "Table Lamps" });
  await lamps.click();
  await expect(lamps).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByRole("article")).toHaveCount(4);
  await expect(panel.getByRole("link", { name: "The Aurelia Arc Desk Lamp", exact: true })).toBeVisible();

  await lamps.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Organic & Wabi" })).toBeFocused();
  await expect(page.getByRole("tabpanel").getByRole("article")).toHaveCount(2);
});

test("room tiles open the filtered mirror listing", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Powder Room", exact: true }).click();
  await expect(page).toHaveURL(/filter=room%3Apowder-room|filter=room:powder-room/);
  await expect(page.getByRole("link", { name: "Remove filter Powder Room" })).toBeVisible();
});
