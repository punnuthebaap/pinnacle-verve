import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

// Local E2E bootstrap: reseed the development database and ensure the E2E admin owner exists.
// Uses the backend repo checked out next to this one (`../pinnacle-verve-back`). Set
// E2E_SKIP_SETUP=1 to run against a stack you've prepared yourself.
export const E2E_ADMIN = { email: "e2e-owner@example.com", password: "e2e-owner-password" };

export default function globalSetup() {
  if (process.env.E2E_SKIP_SETUP) return;
  const backend = resolve(__dirname, "../../pinnacle-verve-back");
  const env = { ...process.env, APP_ENV: "development" };
  execFileSync("go", ["run", "./cmd/seed"], { cwd: backend, env, stdio: "inherit" });
  execFileSync("go", ["run", "./cmd/admin", "create-owner", "-email", E2E_ADMIN.email, "-name", "E2E Owner", "-dev-reset"], {
    cwd: backend,
    env: { ...env, ADMIN_PASSWORD: E2E_ADMIN.password },
    stdio: "inherit",
  });
}
