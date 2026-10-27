import { expect, test } from "@playwright/test";

test("product page shows spec sheet, care, reviews and pairings", async ({ page }) => {
  await page.goto("/products/contour-architectural-vanity-mirror");

  const spec = page.getByRole("region", { name: "Engineered with Sculptural Precision." });
  await expect(spec.getByText("Aircraft-grade aluminum structural chassis", { exact: false })).toBeVisible();
  await expect(spec.getByText("8.4 kg (18.5 lbs)")).toBeVisible();

  await expect(page.getByRole("region", { name: "Care Instructions & Maintenance" }).getByRole("listitem")).toHaveCount(6);

  const reviews = page.getByRole("region", { name: "Reviews" });
  await expect(reviews.getByText("112 verified ratings")).toBeVisible();
  await expect(reviews.getByText("Suhasini Mehta")).toBeVisible();

  const pairs = page.getByRole("region", { name: "Pairs Well With" });
  await expect(pairs.getByRole("listitem")).toHaveCount(3);
  await pairs.getByRole("button", { name: "Add The Aurelia Arc Desk Lamp to bag" }).click();
  await expect(page.getByRole("dialog", { name: /Your Bag/ }).getByText("The Aurelia Arc Desk Lamp")).toBeVisible();
});

test("sticky quick-order bar appears after scrolling past the main CTA", async ({ page }) => {
  await page.goto("/products/contour-architectural-vanity-mirror");
  const bar = page.getByRole("region", { name: "Quick order" });
  await expect(bar).toBeHidden();
  await page.getByRole("region", { name: "Care Instructions & Maintenance" }).scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await expect(bar.getByText(/Selected: Large \(36" x 24"\)/)).toBeVisible();
  await bar.getByRole("button", { name: "Quick order" }).click();
  await expect(page.getByRole("dialog", { name: /Your Bag/ }).getByText("Contour Architectural Vanity Mirror")).toBeVisible();
});
