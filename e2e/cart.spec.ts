import { expect, test } from "@playwright/test";

test("bag page notes and enhancements carry through to the confirmed order", async ({ page }) => {
  await page.goto("/products/aurelia-arc-desk-lamp");
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await page
    .getByRole("dialog", { name: /Your Bag/ })
    .getByRole("link", { name: "View full bag" })
    .click();

  await expect(page.getByRole("heading", { level: 1, name: "Your Curated Sanctuary" })).toBeVisible();
  const notes = page.getByRole("textbox", { name: /Mention specific wall substrates/ });
  await notes.fill("Exposed brick wall; lift access via Tower B.");
  await notes.blur();
  await expect(page.getByText("Saved to your bag")).toBeVisible();

  await page.getByRole("button", { name: "Add Anti-Static Care Kit" }).click();
  await expect(page.getByRole("button", { name: "Remove Anti-Static Care Kit" })).toHaveAttribute("aria-pressed", "true");
  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary.getByRole("term").filter({ hasText: "Anti-Static Care Kit" })).toBeVisible();

  await summary.getByRole("link", { name: /Proceed to secure checkout/ }).click();
  await expect(page.getByLabel("Installation notes (optional)")).toHaveValue("Exposed brick wall; lift access via Tower B.");
  // Toggling the wall mount keeps the care kit chosen on the bag page.
  await page.getByRole("checkbox").click();
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByRole("term").filter({ hasText: "Anti-Static Care Kit" })).toBeVisible();

  await page.getByLabel("Email for order updates").fill("collector@example.com");
  await page.getByLabel("Consignee full name").fill("Ananya Varma");
  await page.getByLabel("Mobile number (+91)").fill("9845012890");
  await page.getByLabel("Flat, villa or building").fill("Penthouse 402, Aura Manor");
  await page.getByLabel("City / District").fill("Bengaluru");
  await page.getByLabel("State").selectOption("Karnataka");
  await page.getByLabel("PIN code").fill("560038");
  await page.getByRole("button", { name: /Authenticate & settle/ }).click();
  await page.getByRole("button", { name: "Simulate successful payment" }).click();

  await expect(page.getByRole("heading", { name: /Thank you, Ananya Varma/ })).toBeVisible();
  const timeline = page.getByRole("region", { name: "Your commission's journey" });
  await expect(timeline.locator('[aria-current="step"]')).toContainText("Artisan Inspection & Timber Crating");
  await expect(page.getByText("“Exposed brick wall; lift access via Tower B.”")).toBeVisible();
});

test("empty bag page offers a way back to the collections", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your bag is empty." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore collections" })).toBeVisible();
});
