import type { MetadataRoute } from "next";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  // Staging/preview deployments (SITE_NOINDEX=true, read at build time) ask every crawler to stay out.
  if (process.env.SITE_NOINDEX === "true") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/cart", "/checkout", "/orders/", "/internal/"] }],
    sitemap: new URL("/sitemap.xml", site).toString(),
  };
}
