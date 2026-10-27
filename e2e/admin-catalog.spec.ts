import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

test("admin creates, publishes and reprices a product; the storefront updates immediately", async ({ page }) => {
  const name = `E2E Brass Sconce ${Date.now()}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const sku = `E2E-${Date.now().toString().slice(-8)}`;

  await page.goto("/admin/login?next=/admin/catalog/products/new");
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  // Create (hidden by default).
  await expect(page.getByRole("heading", { level: 1, name: "New product" })).toBeVisible();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(name);
  await expect(page.getByRole("textbox", { name: "URL slug", exact: true })).toHaveValue(slug);
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption({ label: "Table Lamps & Sculptural Lumina" });
  await page.getByRole("textbox", { name: "Material label", exact: true }).fill("Solid Brass");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page).toHaveURL(/\/admin\/catalog\/products\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("status")).toContainText("Product created");

  // A variant with MRP below price is rejected with an actionable message.
  const variants = page.getByRole("region", { name: "Variants" });
  await variants.getByRole("button", { name: "+ Add variant" }).click();
  await variants.getByLabel("SKU 1").fill(sku);
  await variants.getByLabel("Price for variant 1").fill("4999");
  await variants.getByLabel("MRP for variant 1").fill("3999");
  await variants.getByLabel("Stock for variant 1").fill("3");
  await variants.getByRole("button", { name: "Save variants" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "MRP must be at least the selling price" })).toBeVisible();
  await variants.getByLabel("MRP for variant 1").fill("5999");
  await variants.getByRole("button", { name: "Save variants" }).click();
  await expect(page.getByRole("status")).toHaveText("Variants saved.");

  // Publish.
  await page.getByRole("checkbox", { name: "Visible on the storefront", exact: true }).check();
  await page.getByRole("button", { name: "Save details, options & content" }).click();
  await expect(page.getByRole("status")).toHaveText("Details saved.");

  const shop = await page.context().newPage();
  await shop.goto(`/products/${slug}`);
  await expect(shop.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(shop.getByRole("button", { name: /Add to cart — ₹4,999/ })).toBeVisible();

  // Reprice in the admin → the cached product page refreshes right away (revalidation, D36).
  await variants.getByLabel("Price for variant 1").fill("4499");
  await variants.getByRole("button", { name: "Save variants" }).click();
  await expect(page.getByRole("status")).toHaveText("Variants saved.");
  await expect(async () => {
    await shop.reload();
    await expect(shop.getByRole("button", { name: /Add to cart — ₹4,499/ })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });

  // Find it by SKU in the catalogue list.
  await page.goto("/admin/catalog");
  await page.getByRole("textbox", { name: "Search", exact: true }).fill(sku);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
});

test("catalogue screens are limited to roles with catalogue access", async ({ request, page }) => {
  const email = `orders-${Date.now()}@example.com`;
  await request.post("/api/v1/admin/session", { data: E2E_ADMIN, headers: { Origin: "http://localhost:3000" } });
  expect(
    (
      await request.post("/api/v1/admin/users", {
        data: { email, name: "Orders Person", role: "orders", password: "orders-pass-1234" },
        headers: { Origin: "http://localhost:3000" },
      })
    ).status(),
  ).toBe(201);
  await page.goto("/admin/login?next=/admin/catalog");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("orders-pass-1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Your role doesn't include catalogue management.")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Catalogue" })).toHaveCount(0);
});
