import { expect, test } from "@playwright/test";

// Streaming briefly leaves a hidden duplicate of Suspense content in the DOM, so these tests use
// role locators (which ignore hidden nodes) or `visible: true`.

test("price + stock refinements apply, show as chips and clear", async ({ page }) => {
  await page.goto("/collections/mirrors");
  await expect(page.getByRole("heading", { name: "Engineered for Indian Coastal & Monsoon Climates" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Require Non-Standard Dimensions?" })).toBeVisible();

  await page.getByRole("spinbutton", { name: "Max ₹" }).fill("15000");
  await page.getByRole("checkbox", { name: "In stock only" }).check();
  await page.getByRole("button", { name: "Apply" }).click();

  await expect(page).toHaveURL(/maxPrice=15000/);
  await expect(page.getByRole("article")).toHaveCount(2); // Contour ₹12,999, Zenith ₹11,499
  await expect(page.getByRole("link", { name: "Remove filter Under ₹15,000" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Remove filter In Stock" })).toBeVisible();

  await page.getByRole("link", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/collections\/mirrors$/);
  await expect(page.getByRole("article")).toHaveCount(8);
});

test("facet groups collapse", async ({ page }) => {
  await page.goto("/collections/table-lamps");
  const option = page.getByRole("link", { name: /3000K Warm Ambient/ });
  await expect(option).toBeVisible();
  await page.locator("summary", { hasText: "Illumination Warmth" }).filter({ visible: true }).click();
  await expect(option).toBeHidden();
});
