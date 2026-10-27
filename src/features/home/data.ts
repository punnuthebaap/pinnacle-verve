import { cacheLife, cacheTag } from "next/cache";
import { bestSellers } from "@/content/home";
import { serverApi } from "@/lib/api/client";

/** Top-rated products for each homepage tab (4 each). */
export async function getBestSellers() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return Promise.all(
    bestSellers.tabs.map(async (tab) => {
      const { data, response } = await serverApi.GET("/products", {
        params: { query: { ...tab.query, sort: "rating", pageSize: 4 } },
      });
      if (!data) throw new Error(`best sellers ${tab.key}: HTTP ${response.status}`);
      return { key: tab.key, label: tab.label, items: data.items };
    }),
  );
}
