import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by the Go API after admin catalogue and settings changes (decision D36). Not exposed via /api (that path
// is proxied to Go). Shared secret: REVALIDATE_SECRET (same value on both services).
const ALLOWED_TAGS = new Set(["catalog", "reviews", "settings", "content"]);

function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "dev-revalidate-secret");
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ code: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && ALLOWED_TAGS.has(t)) : [];
  if (tags.length === 0) return Response.json({ code: "no_valid_tags" }, { status: 400 });
  // expire: 0 → no stale reads; after an admin edit, an old price or variant ID must never be served.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tags });
}
