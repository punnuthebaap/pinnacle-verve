import { cacheLife, cacheTag } from "next/cache";
import { serverApi } from "@/lib/api/client";

// Cached catalogue reads (Cache Components). Tagged so a future admin webhook can revalidate on change.

export type ListingQuery = {
  category: string;
  filter: string[];
  sort?: "featured" | "price_asc" | "price_desc" | "rating" | "newest";
  page: number;
  /** Whole rupees (URL-friendly); converted to paise for the API. */
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
};

export const PAGE_SIZE = 12;

export async function getCategories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, response } = await serverApi.GET("/categories");
  if (!data) throw new Error(`categories: HTTP ${response.status}`);
  return data.items;
}

export async function getCategory(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, response } = await serverApi.GET("/categories/{slug}", { params: { path: { slug } } });
  if (response.status === 404) return null;
  if (!data) throw new Error(`category ${slug}: HTTP ${response.status}`);
  return data;
}

export async function getProducts(q: ListingQuery) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await serverApi.GET("/products", {
    params: {
      query: {
        category: q.category,
        filter: q.filter.length ? q.filter : undefined,
        sort: q.sort,
        page: q.page,
        pageSize: PAGE_SIZE,
        minPrice: q.minPrice === undefined ? undefined : q.minPrice * 100,
        maxPrice: q.maxPrice === undefined ? undefined : q.maxPrice * 100,
        inStock: q.inStock,
      },
    },
  });
  if (error) throw new Error(`products: ${error.title}`);
  return data;
}

export async function getReviews(slug: string, page = 1) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", "reviews");
  const { data, response } = await serverApi.GET("/products/{slug}/reviews", { params: { path: { slug }, query: { page, pageSize: 5 } } });
  if (!data) throw new Error(`reviews ${slug}: HTTP ${response.status}`);
  return data;
}

export async function getRelated(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, response } = await serverApi.GET("/products/{slug}/related", { params: { path: { slug } } });
  if (!data) throw new Error(`related ${slug}: HTTP ${response.status}`);
  return data.items;
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, response } = await serverApi.GET("/products/{slug}", { params: { path: { slug } } });
  if (response.status === 404) return null;
  if (!data) throw new Error(`product ${slug}: HTTP ${response.status}`);
  return data;
}
