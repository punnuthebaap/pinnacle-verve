import { defineConfig, devices } from "@playwright/test";

// E2E runs against a running stack: Go API (seeded, PAYMENT_PROVIDER=mock) + Next.js on BASE_URL.
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  outputDir: "./e2e/.results",
  fullyParallel: false,
  // Specs share one seeded database (stock, carts), so run them serially; allow for cold caches.
  workers: 1,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    viewport: { width: 1280, height: 900 }, // desktop design width
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } }],
});
