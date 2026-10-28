import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

const origin = () => ({ Origin: new URL(test.info().project.use.baseURL ?? "http://localhost:3000").origin });

async function signIn(page: Page, next: string) {
  await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("moderator rejects a review and publishes it again; the product page follows", async ({ page, browser }) => {
  const quote = "The anti-fog heating element works like magic.";
  await signIn(page, "/admin/reviews");
  await expect(page.getByRole("heading", { level: 1, name: "Reviews" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Pending/ })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Published" }).click();
  await page.getByRole("textbox", { name: "Search" }).fill("anti-fog");
  await page.getByRole("button", { name: "Search" }).click();
  const review = page.getByRole("listitem").filter({ has: page.getByRole("article", { name: /Review by Suhasini Mehta/ }) });
  await expect(review).toContainText(quote);
  await review.getByRole("button", { name: "Reject" }).click();
  await expect(page.getByRole("status")).toContainText("Review by Suhasini Mehta rejected.");

  const shop = await (await browser.newContext()).newPage();
  await expect(async () => {
    await shop.goto("/products/contour-architectural-vanity-mirror");
    await expect(shop.locator("#main").getByText(quote)).toHaveCount(0, { timeout: 1000 });
  }).toPass({ timeout: 10_000 });

  await page.getByRole("button", { name: "Rejected" }).click();
  await expect(review).toContainText("Rejected by E2E Owner");
  await review.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toContainText("Review by Suhasini Mehta published.");
  await expect(async () => {
    await shop.reload();
    await expect(shop.locator("#main").getByText(quote)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
});

test("newsletter subscribers can be found, downloaded and removed", async ({ page, request }) => {
  const email = `e2e-news-${Date.now()}@example.com`;
  expect((await request.post("/api/v1/newsletter/subscriptions", { data: { email }, headers: origin() })).status()).toBe(202);

  await signIn(page, "/admin/newsletter");
  await expect(page.getByRole("heading", { level: 1, name: "Newsletter" })).toBeVisible();
  await page.getByRole("textbox", { name: "Search" }).fill(email);
  await page.getByRole("button", { name: "Search" }).click();
  const row = page.getByRole("row").filter({ hasText: email });
  await expect(row).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download CSV" }).click()]);
  const csv = readFileSync(await download.path(), "utf8");
  expect(csv.startsWith("email,subscribed_at\n")).toBe(true);
  expect(csv).toContain(`${email},`);

  await row.getByRole("button", { name: `Remove ${email}` }).click();
  await page.getByRole("dialog", { name: "Remove this subscriber?" }).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("status")).toHaveText(`${email} removed from the list.`);
  await expect(row).toHaveCount(0);
});
