import type { NextConfig } from "next";

// Go API origin used for the /api proxy and server-side fetches.
const apiOrigin = process.env.API_INTERNAL_URL ?? "http://localhost:8080";

// Content-Security-Policy for production builds (dev needs eval for fast refresh). Everything is
// same-origin: fonts are self-hosted by next/font, images and the API go through this server.
// 'unsafe-inline' scripts: Next's inline bootstrap needs it unless every page is rendered per request
// with a nonce, which would give up the prerendered shells. The payment gateway's origins are added
// with Razorpay (ROADMAP B1).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");
const production = process.env.NODE_ENV === "production";
const https = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");
// Staging/preview deployments must never be indexed (placeholder catalogue, test payments).
const noindex = process.env.SITE_NOINDEX === "true";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (deploy/); `npm start` keeps working without it.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Same-origin proxy: the browser only talks to Next.js, so the session cookie stays first-party.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
      // Uploaded product images (served by the API from local disk until a bucket/CDN is chosen, B9).
      { source: "/media/:path*", destination: `${apiOrigin}/media/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          ...(production ? [{ key: "Content-Security-Policy", value: csp }] : []),
          ...(https ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
          ...(noindex ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
      // Admin is private: never indexed, never cached by shared caches.
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/admin",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
