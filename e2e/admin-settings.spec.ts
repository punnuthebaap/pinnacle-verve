import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

const origin = () => ({ Origin: new URL(test.info().project.use.baseURL ?? "http://localhost:3000").origin });

test("owner changes shipping, payment methods, an add-on price and the WhatsApp number; the storefront follows immediately", async ({ page, browser }) => {
  await page.goto("/admin/login?next=/admin/settings");
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();

  // Other specs rely on the seeded values, so put them back afterwards.
  const original = await (await page.request.get("/api/v1/admin/settings")).json();
  const addons = (await (await page.request.get("/api/v1/admin/addons")).json()).items;
  try {
    const settings = page.getByRole("region", { name: "Store settings" });
    await expect(settings.getByText("Using the initial values from the server configuration.")).toBeVisible();
    await settings.getByRole("textbox", { name: "Shipping charge per order (₹)" }).fill("499");
    await settings.getByRole("checkbox", { name: "Net banking" }).uncheck();
    await expect(settings.getByRole("checkbox", { name: "Cash on delivery" })).toHaveCount(0);
    const whatsapp = settings.getByRole("textbox", { name: "WhatsApp number" });
    await expect(whatsapp).toHaveValue("+918084047949");
    await whatsapp.fill("+91 99000 11122");
    await settings.getByRole("button", { name: "Save store settings" }).click();
    await expect(page.getByRole("status")).toHaveText("Settings saved.");
    await expect(settings.getByText(/Last changed .* by E2E Owner\./)).toBeVisible();
    await expect(whatsapp).toHaveValue("+919900011122");

    const mount = page.getByRole("group", { name: "white-glove-mount" });
    await mount.getByRole("textbox", { name: "Price (₹)" }).fill("999");
    await mount.getByRole("button", { name: "Save add-on" }).click();
    await expect(page.getByRole("status")).toHaveText("Add-on “White-Glove Wall Mount” saved.");

    // A new add-on, created switched off, isn't offered to shoppers.
    const fresh = page.getByRole("group", { name: "New add-on" });
    await fresh.getByRole("textbox", { name: "Name" }).fill("Brass Polish Service");
    await expect(fresh.getByRole("textbox", { name: "Code" })).toHaveValue("brass-polish-service");
    await fresh.getByRole("textbox", { name: "Price (₹)" }).fill("299");
    await fresh.getByRole("checkbox", { name: "Offered to shoppers" }).uncheck();
    await fresh.getByRole("button", { name: "Create add-on" }).click();
    await expect(page.getByRole("status")).toHaveText("Add-on “Brass Polish Service” created.");
    await expect(page.getByRole("group", { name: "brass-polish-service" })).toBeVisible();

    const shopper = await (await browser.newContext()).newPage();
    const product = await (await shopper.request.get("/api/v1/products/zenith-minimalist-round")).json();
    await shopper.request.post("/api/v1/cart/items", { data: { variantId: product.defaultVariantId, quantity: 1 }, headers: origin() });
    await shopper.goto("/checkout");
    await expect(shopper.getByRole("radio", { name: /Net Banking/ })).toBeDisabled();
    await expect(shopper.getByText("Currently unavailable")).toBeVisible();
    await expect(shopper.getByRole("radio", { name: /UPI/ })).toBeChecked();
    await expect(shopper.getByRole("radio", { name: /Cash on Delivery/ })).toHaveCount(0);
    await expect(shopper.getByText("+₹999")).toBeVisible();
    await expect(shopper.getByText("Brass Polish Service")).toHaveCount(0);
    await expect(shopper.locator("#main").getByText("Transit crating & shipping").locator("..")).toContainText("₹499");

    // The homepage WhatsApp button follows (settings changes revalidate the cached contact details).
    await expect(async () => {
      await shopper.goto("/");
      await expect(shopper.getByRole("link", { name: "WhatsApp Floor Stylist" })).toHaveAttribute("href", "https://wa.me/919900011122", { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
  } finally {
    const keys = ["whiteGloveThresholdPaise", "shippingPaise", "addonGstRateBps", "paymentMethods", "pendingOrderTtlMinutes", "whatsappNumber"];
    const input = Object.fromEntries(keys.map((k) => [k, original[k]]));
    await page.request.put("/api/v1/admin/settings", { data: input, headers: origin() });
    for (const { code, ...a } of addons) await page.request.put(`/api/v1/admin/addons/${code}`, { data: a, headers: origin() });
  }
});
