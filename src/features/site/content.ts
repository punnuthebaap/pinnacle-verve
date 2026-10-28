import { cacheLife, cacheTag } from "next/cache";
import { serverApi } from "@/lib/api/client";
import { homeDefaults, siteDefaults, type ContentPage, type HomeContent, type SiteContent } from "./defaults";

// Saved content is cached with tag "content" (revalidated on save). If the API can't be reached (e.g. a
// build without the API), the bundled copy is shown; it's re-checked within minutes.

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");
  const res = await serverApi.GET("/content/site").catch(() => null);
  return res?.data ?? siteDefaults;
}

export async function getHomeContent(): Promise<HomeContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");
  const res = await serverApi.GET("/content/home").catch(() => null);
  return res?.data ?? homeDefaults;
}

/** A published content page, or null (the storefront then shows its "being prepared" placeholder). */
export async function getContentPage(slug: string): Promise<ContentPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");
  const res = await serverApi.GET("/content/pages/{slug}", { params: { path: { slug } } }).catch(() => null);
  return res?.data ?? null;
}
