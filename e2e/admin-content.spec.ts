import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

async function signIn(page: Page) {
  await page.goto("/admin/login?next=/admin/content");
  await page.getByLabel("Email").fill(E2E_ADMIN.email);
  await page.getByLabel("Password").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Content" })).toBeVisible();
}

/** Reload the storefront page until the check passes (saves revalidate the cached copy). */
async function eventually(shop: Page, url: string, check: () => Promise<void>) {
  await expect(async () => {
    await shop.goto(url);
    await check();
  }).toPass({ timeout: 10_000 });
}

// Each test puts the copy back, so later specs see the original storefront.
test("editors change the announcement bar and footer; unsafe links are refused", async ({ page, browser }) => {
  await signIn(page);
  const shop = await (await browser.newContext()).newPage();
  const message = page.getByRole("textbox", { name: "Message 1", exact: true });
  const footerLink = page.getByRole("textbox", { name: "Column 1 link 1 label", exact: true });
  const original = { message: await message.inputValue(), link: await footerLink.inputValue() };
  await expect(page.getByText("Showing the storefront's built-in copy.")).toBeVisible();

  const menuHref = page.getByRole("textbox", { name: "Menu item 2 link", exact: true });
  const href = await menuHref.inputValue();
  await menuHref.fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Save header & footer" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "isn't an allowed link" })).toBeVisible();
  await menuHref.fill(href);

  await message.fill("E2E: Monsoon atelier sale");
  await footerLink.fill("E2E Mirrors");
  await page.getByRole("button", { name: "Save header & footer" }).click();
  await expect(page.getByRole("status")).toHaveText("Header & footer saved. The storefront is updated.");
  await expect(page.getByText(/Last saved .* by E2E Owner\./).first()).toBeVisible();
  await eventually(shop, "/", async () => {
    await expect(shop.getByText("E2E: Monsoon atelier sale")).toBeVisible({ timeout: 1000 });
    await expect(shop.getByRole("contentinfo").getByRole("link", { name: "E2E Mirrors" })).toBeVisible({ timeout: 1000 });
  });

  await message.fill(original.message);
  await footerLink.fill(original.link);
  await page.getByRole("button", { name: "Save header & footer" }).click();
  await expect(page.getByRole("status")).toHaveText("Header & footer saved. The storefront is updated.");
  await eventually(shop, "/", async () => {
    await expect(shop.getByRole("contentinfo").getByRole("link", { name: original.link })).toBeVisible({ timeout: 1000 });
  });
});

test("editors change the homepage hero text", async ({ page, browser }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Homepage" }).click();
  const badge = page.getByRole("textbox", { name: "Badge", exact: true });
  const original = await badge.inputValue();
  await badge.fill("E2E Monsoon Edit");
  await page.getByRole("button", { name: "Save homepage" }).click();
  await expect(page.getByRole("status")).toHaveText("Homepage saved. The storefront is updated.");

  const shop = await (await browser.newContext()).newPage();
  await eventually(shop, "/", async () => {
    await expect(shop.getByText("E2E Monsoon Edit")).toBeVisible({ timeout: 1000 });
  });

  await badge.fill(original);
  await page.getByRole("button", { name: "Save homepage" }).click();
  await expect(page.getByRole("status")).toHaveText("Homepage saved. The storefront is updated.");
  await eventually(shop, "/", async () => {
    await expect(shop.getByText(original)).toBeVisible({ timeout: 1000 });
  });
});

test("editors publish a content page and take it down again", async ({ page, browser }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Pages" }).click();
  await page.getByRole("button", { name: "Edit Transit Insurance" }).click();
  await page.getByRole("textbox", { name: "Page text" }).fill("## What is covered\n\nEvery piece is insured in transit.\n\n- Breakage\n- Loss");
  await expect(page.getByRole("region", { name: "Preview" }).getByRole("heading", { name: "What is covered" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Published on the storefront" }).check();
  await page.getByRole("button", { name: "Save page" }).click();
  await expect(page.getByRole("status")).toHaveText("“Transit Insurance” is published.");

  const shop = await (await browser.newContext()).newPage();
  await eventually(shop, "/transit-insurance", async () => {
    await expect(shop.getByRole("heading", { level: 2, name: "What is covered" })).toBeVisible({ timeout: 1000 });
    await expect(shop.getByRole("listitem").filter({ hasText: "Breakage" })).toBeVisible({ timeout: 1000 });
  });

  await page.getByRole("checkbox", { name: "Published on the storefront" }).uncheck();
  await page.getByRole("button", { name: "Save page" }).click();
  await expect(page.getByRole("status")).toHaveText("“Transit Insurance” saved as a draft.");
  await eventually(shop, "/transit-insurance", async () => {
    await expect(shop.getByText("This page is being prepared by our studio.")).toBeVisible({ timeout: 1000 });
  });
});
