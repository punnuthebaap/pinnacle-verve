import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { pendingPages } from "@/content/site";
import { getContentPage } from "@/features/site/content";
import { serverApi } from "@/lib/api/client";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Live catalogue paths; empty when the API can't be reached (the static entries are still listed). */
async function catalogPaths(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  try {
    const paths: string[] = [];
    const cats = await serverApi.GET("/categories");
    for (const c of cats.data?.items ?? []) paths.push(`/collections/${c.slug}`);
    for (let page = 1; page <= 50; page++) {
      const { data } = await serverApi.GET("/products", { params: { query: { page, pageSize: 48 } } });
      if (!data || data.items.length === 0) break;
      for (const p of data.items) paths.push(`/products/${p.slug}`);
      if (page * 48 >= data.total) break;
    }
    return paths;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await Promise.all(Object.keys(pendingPages).map(async (slug) => ((await getContentPage(slug)) ? `/${slug}` : null)));
  const paths = ["/", "/collections", ...(await catalogPaths()), ...pages.filter((p): p is string => p !== null)];
  return paths.map((p) => ({ url: new URL(p, site).toString() }));
}
