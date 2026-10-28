import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

// A shopper (own browser context) buys one unit through the API and pays with the mock gateway.
async function paidOrder(browser: Browser): Promise<{ ref: string; shopper: Page }> {
  const shopper = await (await browser.newContext()).newPage();
  const origin = { Origin: new URL(test.info().project.use.baseURL ?? "http://localhost:3000").origin };
  const product = await (await shopper.request.get("/api/v1/products/zenith-minimalist-round")).json();
  expect((await shopper.request.post("/api/v1/cart/items", { data: { variantId: product.defaultVariantId, quantity: 1 }, headers: origin })).ok()).toBe(true);
  const res = await shopper.request.post("/api/v1/orders", {
    headers: { ...origin, "Idempotency-Key": `e2e-orders-${Date.now()}-${Math.random().toString(36).slice(2)}` },
    data: {
      email: "orders-e2e@example.com",
      paymentMethod: "upi",
      shippingAddress: { fullName: "Ira Menon", phone: "9845012890", line1: "12 Lavelle Road", city: "Bengaluru", state: "Karnataka", pincode: "560001" },
    },
  });
  expect(res.status()).toBe(201);
  const created = await res.json();
  const paid = await shopper.request.post(`/api/v1/payments/mock/${created.payment.providerOrderId}/complete`, {
    data: { outcome: "success" },
    headers: origin,
  });
  expect(paid.status()).toBe(204);
  return { ref: created.order.ref, shopper };
}

async function signIn(page: Page, next: string) {
  await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("admin dispatches an order with tracking the shopper can see, and adds a note", async ({ page, browser }) => {
  const { ref, shopper } = await paidOrder(browser);

  await signIn(page, "/admin/orders");
  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  await page.getByRole("button", { name: /^To fulfil/ }).click();
  await expect(page.getByRole("button", { name: /^To fulfil/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: ref }).click();
  await expect(page.getByRole("heading", { level: 1, name: `Order ${ref}` })).toBeVisible();

  const fulfilment = page.getByRole("region", { name: "Fulfilment" });
  await fulfilment.getByRole("combobox", { name: "New status" }).selectOption({ label: "In transit" });
  await fulfilment.getByRole("textbox", { name: "Carrier" }).fill("Delhivery");
  await fulfilment.getByRole("textbox", { name: "Tracking number" }).fill("DL-E2E-1");
  await fulfilment.getByRole("button", { name: "Mark as in transit" }).click();
  await expect(page.getByRole("status")).toHaveText("Marked as in transit.");
  await expect(page.getByText("Fulfilment: In transit · Delhivery DL-E2E-1")).toBeVisible();

  // Dispatched orders can't be cancelled here.
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);

  const timeline = page.getByRole("region", { name: "Timeline" });
  await timeline.getByRole("textbox", { name: "Internal note" }).fill("Customer asked for a call before delivery.");
  await timeline.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByRole("status")).toHaveText("Note added.");
  await expect(timeline.getByRole("listitem").first()).toContainText("Customer asked for a call before delivery.");
  await expect(timeline.getByRole("listitem").first()).toContainText("E2E Owner");

  await shopper.goto(`/orders/${ref}`);
  await expect(shopper.getByText("Shipped with Delhivery · Tracking number DL-E2E-1")).toBeVisible();
});

test("cancelling a paid order flags a refund until it is recorded; the shopper sees the outcome", async ({ page, browser }) => {
  const { ref, shopper } = await paidOrder(browser);

  await signIn(page, `/admin/orders/${ref}`);
  await expect(page.getByRole("heading", { level: 1, name: `Order ${ref}` })).toBeVisible();
  await page.getByRole("button", { name: "Cancel order" }).click();
  const cancel = page.getByRole("dialog", { name: `Cancel order ${ref}?` });
  await cancel.getByRole("textbox", { name: "Reason" }).fill("Customer cancelled by phone");
  await cancel.getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByRole("status")).toHaveText("Order cancelled.");
  await expect(page.getByRole("heading", { name: "Refund due" })).toBeVisible();

  await shopper.goto(`/orders/${ref}`);
  await expect(shopper.getByRole("heading", { level: 1, name: "This order has been cancelled." })).toBeVisible();
  await expect(shopper.getByText("Your payment will be refunded in full")).toBeVisible();

  // It's listed under "Needs attention" until the refund is recorded.
  await page.goto("/admin/orders");
  await page.getByRole("button", { name: /^Needs attention/ }).click();
  await expect(page.getByRole("link", { name: ref })).toBeVisible();
  await page.getByRole("link", { name: ref }).click();

  await page.getByRole("button", { name: "Record refund" }).click();
  const refund = page.getByRole("dialog", { name: "Record refund" });
  await refund.getByRole("textbox", { name: "Gateway refund reference" }).fill("rfnd_E2E_001");
  await refund.getByRole("button", { name: "Record refund" }).click();
  await expect(page.getByRole("status")).toHaveText("Refund recorded.");
  await expect(page.getByRole("heading", { name: "Refund due" })).toHaveCount(0);
  await expect(page.getByText("Refund recorded (reference rfnd_E2E_001)")).toBeVisible();

  await shopper.reload();
  await expect(shopper.getByText("Your payment has been refunded in full")).toBeVisible();
});
