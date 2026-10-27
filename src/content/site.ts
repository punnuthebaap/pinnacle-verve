// Site-wide copy and navigation (from the Figma desktop frames). Edit here, not in components.

export const announcement = {
  messages: ["Free white-glove delivery across India", "100% transit safe packaging", "Easy 7-day returns", "Try in AR"],
};

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/collections" },
  { label: "Shop by Room", href: "/shop-by-room" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/best-sellers" },
  { label: "Size Guide", href: "/size-guide" },
];

// Canonical footer = homepage variant (decision D10).
export const footerColumns = [
  {
    title: "Shop",
    links: [
      { label: "All Mirrors", href: "/collections/mirrors" },
      { label: "Arch Series", href: "/collections/mirrors?filter=shape:arch-crown" },
      { label: "Organic Flow", href: "/collections/mirrors?filter=shape:organic-freeform" },
      { label: "All Table Lamps", href: "/collections/table-lamps" },
      { label: "Custom Dimensions", href: "/custom-dimensions" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Delivery & Pincode Checker", href: "/delivery" },
      { label: "White-Glove Installation", href: "/white-glove-installation" },
      { label: "7-Day Hassle-Free Returns", href: "/returns" },
      { label: "Warranty & Care", href: "/warranty-and-care" },
      { label: "Track Order", href: "/track-order" },
    ],
  },
  {
    title: "About & Studio",
    links: [
      { label: "The Pinnacle Story", href: "/our-story" },
      { label: "Craftsmanship & Materials", href: "/craftsmanship" },
      { label: "Interior Designer Trade Program", href: "/trade-program" },
      { label: "Sustainability", href: "/sustainability" },
      { label: "Press & Architectural Digest", href: "/press" },
    ],
  },
];

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Transit Insurance", href: "/transit-insurance" },
];

export const copyright = "© 2026 Pinnacle Verve Living Pvt. Ltd. Crafted with reverence for modern Indian homes.";

export const paymentMethods =["UPI (GPay • PhonePe • Paytm)", "Visa / Mastercard / Amex", "Netbanking", "COD available", "GST invoicing"];

/**
 * Destinations linked from navigation that have no approved design or copy yet (ROADMAP B6/B7, M5).
 * They render a branded placeholder instead of a 404.
 */
export const pendingPages: Record<string, string> = {
  "shop-by-room": "Shop by Room",
  "new-arrivals": "New Arrivals",
  "best-sellers": "Best Sellers",
  "size-guide": "Size Guide",
  "custom-dimensions": "Custom Dimensions",
  delivery: "Delivery & Pincode Checker",
  "white-glove-installation": "White-Glove Installation",
  returns: "7-Day Hassle-Free Returns",
  "warranty-and-care": "Warranty & Care",
  "track-order": "Track Order",
  "our-story": "The Pinnacle Story",
  craftsmanship: "Craftsmanship & Materials",
  "trade-program": "Interior Designer Trade Program",
  sustainability: "Sustainability",
  press: "Press & Architectural Digest",
  "privacy-policy": "Privacy Policy",
  "terms-of-service": "Terms of Service",
  "transit-insurance": "Transit Insurance",
  wishlist: "Saved Items",
  account: "Account",
  search: "Search the Archive",
};

/** Per-category editorial extras not stored in the catalogue API. */
export const categoryExtras: Record<string, { shortName: string; breadcrumb: string; assurance?: string }> = {
  mirrors: { shortName: "Mirrors", breadcrumb: "All Mirrors", assurance: "Zero-distortion optical standard" },
  "table-lamps": { shortName: "Table Lamps", breadcrumb: "All Table Lamps", assurance: "Architectural illumination" },
};
