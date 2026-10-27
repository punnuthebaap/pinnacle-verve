import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

// 1×1 PNG; the API detects the type from the bytes.
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const origin = { Origin: "http://localhost:3000" };

test("admin uploads, reorders and deletes product images; the storefront shows them", async ({ page }) => {
  const name = `E2E Image Lamp ${Date.now()}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: /Welcome, E2E/ })).toBeVisible();

  // A live product to work on, set up through the API (page.request shares the admin cookie).
  const cats = await (await page.request.get("/api/v1/admin/categories")).json();
  const input = {
    slug,
    // Same category as the other admin E2E products, away from the ones listing tests count.
    categoryId: cats.items.find((c: { name: string }) => c.name === "Table Lamps & Sculptural Lumina").id,
    name,
    subtitle: "",
    series: "",
    materialLabel: "",
    sizeLabel: "",
    description: "",
    shippingNote: "",
    badges: [],
    features: [],
    options: [],
    specs: [],
    care: [],
    facts: [],
    gstRateBps: 1800,
    rank: 100,
    isActive: false,
  };
  const product = await (await page.request.post("/api/v1/admin/products", { data: input, headers: origin })).json();
  const sku = `E2E-IMG-${Date.now().toString().slice(-8)}`;
  const variants = { variants: [{ sku, options: {}, pricePaise: 299900, mrpPaise: 299900, stock: 5, isActive: true }] };
  expect((await page.request.put(`/api/v1/admin/products/${product.id}/variants`, { data: variants, headers: origin })).ok()).toBe(true);
  expect((await page.request.put(`/api/v1/admin/products/${product.id}`, { data: { ...input, isActive: true }, headers: origin })).ok()).toBe(true);

  await page.goto(`/admin/catalog/products/${product.id}`);
  const images = page.getByRole("region", { name: "Images" });
  await expect(images.getByText("No images yet.")).toBeVisible();

  // Wrong type is caught before upload.
  await images.getByLabel("Add images").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await expect(images.getByRole("alert")).toHaveText("notes.txt isn’t a JPEG, PNG or WebP image.");

  await images.getByRole("textbox", { name: "Alt text for new images" }).fill("Lamp from the front");
  await images.getByLabel("Add images").setInputFiles([
    { name: "front.png", mimeType: "image/png", buffer: png },
    { name: "side.png", mimeType: "image/png", buffer: png },
  ]);
  await expect(page.getByRole("status")).toHaveText("2 images uploaded.");
  await expect(images.getByRole("listitem")).toHaveCount(2);

  // Second image becomes the main one with its own alt text.
  await images.getByRole("textbox", { name: "Alt text for image 2" }).fill("Lamp from the side");
  await images.getByRole("button", { name: "Make main" }).click();
  await images.getByRole("button", { name: "Save order & alt text" }).click();
  await expect(page.getByRole("status")).toHaveText("Image order and alt text saved.");
  await expect(images.getByRole("textbox", { name: "Alt text for image 1" })).toHaveValue("Lamp from the side");

  const shop = await page.context().newPage();
  await expect(async () => {
    await shop.goto(`/products/${slug}`);
    await expect(shop.getByRole("img", { name: "Lamp from the side" })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  // The file is really served (through the /media proxy and the image optimizer).
  // (naturalWidth can't be used: srcset density makes a 1×1 image report 0.)
  const src = await shop.getByRole("img", { name: "Lamp from the side" }).evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(src).toContain("%2Fmedia%2Fproducts%2F");
  const served = await shop.request.get(src);
  expect(served.status()).toBe(200);
  expect(served.headers()["content-type"]).toMatch(/^image\//);

  // Delete asks for confirmation.
  await images.getByRole("button", { name: "Delete image 2" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete this image?" });
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(images.getByRole("listitem")).toHaveCount(2);
  await images.getByRole("button", { name: "Delete image 2" }).click();
  await confirm.getByRole("button", { name: "Delete image" }).click();
  await expect(page.getByRole("status")).toHaveText("Image deleted.");
  await expect(images.getByRole("listitem")).toHaveCount(1);
});
