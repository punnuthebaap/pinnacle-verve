import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("admin pages require sign-in and return to the requested page", async ({ page }) => {
  await page.goto("/admin/users");
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fusers/);
  await signIn(page, E2E_ADMIN.email, "definitely-wrong-password");
  // Next.js also renders a route announcer with role="alert", so match the message itself.
  await expect(page.getByRole("alert").filter({ hasText: "Incorrect email or password" })).toBeVisible();
  await signIn(page, E2E_ADMIN.email, E2E_ADMIN.password);
  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
});

test("owner manages users, sees the audit log and signs out", async ({ page }) => {
  const email = `catalog-${Date.now()}@example.com`;
  await page.goto("/admin/login");
  await signIn(page, E2E_ADMIN.email, E2E_ADMIN.password);
  await expect(page.getByRole("heading", { name: /Welcome, E2E/ })).toBeVisible();

  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Users" }).click();
  const form = page.getByRole("form", { name: "Add an admin" });
  await form.getByLabel("Name").fill("Catalogue Manager");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Role").selectOption("catalog");
  await form.getByLabel("Temporary password").fill("catalog-pass-123");
  await form.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText("Account created");
  const row = page.getByRole("row").filter({ hasText: email });
  await expect(row).toContainText("Active");
  await row.getByRole("button", { name: `Reset password for ${email}` }).click();
  const reset = page.getByRole("dialog", { name: "Reset password for Catalogue Manager" });
  await reset.getByLabel("New temporary password").fill("catalog-pass-456");
  await reset.getByRole("button", { name: "Reset password" }).click();
  await expect(page.getByRole("status")).toContainText(`Password reset for ${email}`);
  await row.getByRole("button", { name: `Disable ${email}` }).click();
  await expect(row).toContainText("Disabled");

  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Audit log" }).click();
  await expect(page.getByRole("cell", { name: "users.create" }).first()).toBeVisible();
  await expect(page.getByRole("cell", { name: "auth.login_failed" }).first()).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("a catalogue manager only sees their area", async ({ page, request }) => {
  // Owner creates the account through the API (same-origin proxy).
  const email = `cat-only-${Date.now()}@example.com`;
  await request.post("/api/v1/admin/session", { data: E2E_ADMIN, headers: { Origin: "http://localhost:3000" } });
  const created = await request.post("/api/v1/admin/users", {
    data: { email, name: "Cat Only", role: "catalog", password: "catalog-pass-123" },
    headers: { Origin: "http://localhost:3000" },
  });
  expect(created.status()).toBe(201);

  await page.goto("/admin/login");
  await signIn(page, email, "catalog-pass-123");
  const nav = page.getByRole("navigation", { name: "Admin" });
  await expect(nav.getByText("Catalogue")).toBeVisible();
  await expect(nav.getByRole("link", { name: "Users" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Audit log" })).toHaveCount(0);
  await page.goto("/admin/users");
  await expect(page.getByText("Only owners can manage admin accounts.")).toBeVisible();
});

test("admin responses are not indexable", async ({ request }) => {
  const res = await request.get("/admin/login");
  expect(res.headers()["x-robots-tag"]).toBe("noindex, nofollow");
});
