import { expect, test } from "@playwright/test";

// M1 acceptance: browse → configure → bag → checkout → (mock) pay → confirmation.
test("guest completes a purchase", async ({ page }) => {
  await page.goto("/collections/mirrors");
  await expect(page.getByRole("heading", { level: 1, name: "Architectural Mirrors & Sculptural Forms" })).toBeVisible();
  await page.screenshot({ path: "e2e/.results/listing.png", fullPage: true });

  // Facet filter narrows the grid.
  await page
    .getByRole("link", { name: /^Organic & Freeform/ })
    .first()
    .click();
  await expect(page).toHaveURL(/filter=shape%3Aorganic-freeform/);
  await expect(page.getByRole("article")).toHaveCount(2);

  await page.getByRole("link", { name: "Contour Architectural Vanity Mirror", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Contour Architectural Vanity Mirror" })).toBeVisible();

  // Selecting a size changes the server-provided price.
  await page.getByText("Grand", { exact: true }).click();
  await expect(page.getByRole("button", { name: /Add to cart — ₹16,499/ })).toBeVisible();
  await page.getByText("Large", { exact: true }).click();
  await page.screenshot({ path: "e2e/.results/product.png", fullPage: true });
  await page.getByRole("button", { name: /Add to cart — ₹12,999/ }).click();

  const bag = page.getByRole("dialog", { name: /Your Bag/ });
  await expect(bag).toBeVisible();
  await expect(bag.getByText("Contour Architectural Vanity Mirror")).toBeVisible();
  await expect(bag.getByText("₹12,999").first()).toBeVisible();
  await page.screenshot({ path: "e2e/.results/bag.png" });
  await bag.getByRole("link", { name: /Proceed to secure checkout/ }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByLabel("Email for order updates").fill("collector@example.com");
  await page.getByLabel("Consignee full name").fill("Ananya Varma");
  await page.getByLabel("Mobile number (+91)").fill("9845012890");
  await page.getByLabel("Flat, villa or building").fill("Penthouse 402, Aura Manor");
  await page.getByLabel("City / District").fill("Bengaluru");
  await page.getByLabel("State").selectOption("Karnataka");
  await page.getByLabel("PIN code").fill("560038");

  // Add-on is priced by the server.
  // Controlled by the server-priced cart, so it flips once the API responds.
  await page.getByRole("checkbox").click();
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByRole("button", { name: /Authenticate & settle ₹13,498/ })).toBeVisible();
  await page.screenshot({ path: "e2e/.results/checkout.png", fullPage: true });
  await page.getByRole("button", { name: /Authenticate & settle/ }).click();

  const gateway = page.getByRole("dialog", { name: /Pay ₹13,498/ });
  await expect(gateway).toBeVisible();
  await gateway.getByRole("button", { name: "Simulate successful payment" }).click();

  await expect(page).toHaveURL(/\/orders\/PV-[A-Z0-9]+$/);
  await expect(page.getByRole("heading", { name: /Thank you, Ananya Varma/ })).toBeVisible();
  await expect(page.getByRole("term").filter({ hasText: "White-Glove Wall Mount" })).toBeVisible();
  await page.screenshot({ path: "e2e/.results/confirmation.png", fullPage: true });

  // Bag is emptied after payment.
  await page.getByRole("button", { name: /Open bag, 0 items/ }).click();
  await expect(page.getByText("Your bag is empty")).toBeVisible();
});

test("failed payment releases the order and keeps the bag", async ({ page }) => {
  await page.goto("/products/zenith-minimalist-round");
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await page
    .getByRole("dialog", { name: /Your Bag/ })
    .getByRole("link", { name: /Proceed to secure checkout/ })
    .click();
  await page.getByLabel("Email for order updates").fill("collector@example.com");
  await page.getByLabel("Consignee full name").fill("Test Buyer");
  await page.getByLabel("Mobile number (+91)").fill("9876543210");
  await page.getByLabel("Flat, villa or building").fill("12 Lake View");
  await page.getByLabel("City / District").fill("Mumbai");
  await page.getByLabel("State").selectOption("Maharashtra");
  await page.getByLabel("PIN code").fill("400001");
  await page.getByRole("button", { name: /Authenticate & settle/ }).click();
  await page.getByRole("button", { name: "Simulate failed payment" }).click();
  await expect(page.getByRole("heading", { name: "Payment was not completed." })).toBeVisible();
  await page.getByRole("button", { name: /Open bag, 1 item/ }).click();
  await expect(page.getByRole("dialog", { name: /Your Bag/ }).getByText("Zenith Minimalist Round")).toBeVisible();
});

test("client-side validation blocks an invalid PIN code", async ({ page }) => {
  await page.goto("/products/lantern-fluted-night-lamp");
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await page.goto("/checkout");
  const pin = page.getByLabel("PIN code");
  await pin.fill("012345");
  expect(await pin.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
});
