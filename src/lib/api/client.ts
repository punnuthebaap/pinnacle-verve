import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type Schemas = components["schemas"];
export type ProductSummary = Schemas["ProductSummary"];
export type ProductDetail = Schemas["ProductDetail"];
export type CategoryDetail = Schemas["CategoryDetail"];
export type Cart = Schemas["Cart"];
export type Order = Schemas["Order"];
export type Problem = Schemas["Problem"];

/** Browser client: same-origin through the Next.js /api rewrite, so the session cookie is sent. */
export const api = createClient<paths>({ baseUrl: "/api/v1" });

/** Server client: talks to the Go API directly. Never forwards user cookies (catalogue only). */
export const serverApi = createClient<paths>({
  baseUrl: `${process.env.API_INTERNAL_URL ?? "http://localhost:8080"}/api/v1`,
});

/** User-facing message for an API problem; falls back to a generic sentence. */
export function problemMessage(error: unknown): string {
  const p = error as Partial<Problem> | undefined;
  return p?.title ?? "Something went wrong. Please try again.";
}
