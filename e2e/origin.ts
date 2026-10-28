import { test } from "@playwright/test";

/** Origin header for direct API calls: the API's CSRF check only accepts the site's own origin (BASE_URL). */
export const origin = () => ({ Origin: new URL(test.info().project.use.baseURL ?? "http://localhost:3000").origin });
