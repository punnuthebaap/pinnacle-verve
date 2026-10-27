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

type Editorial = { eyebrow: string; title: string; body: string };

export type CategoryExtras = {
  shortName: string;
  breadcrumb: string;
  assurance?: string;
  /** Wide editorial block inserted into the grid after `after` products (first page only). */
  interstitial?: Editorial & { after: number; stats: { value: string; label: string }[] };
  /** Card appended to the grid (first page only). */
  customCard?: Editorial & { cta: string; href: string; note?: string };
  guarantees: { title: string; body: string }[];
};

const zeroBreakage = {
  title: "Zero-Breakage Guarantee",
  body: "Heavyweight reinforced wooden crate with multi-tier high density foam suspension. If anything fractures in transit, immediate replacement is dispatched same-day.",
};
const inHomeTrial = {
  title: "7-Day In-Home Trial",
  body: "Experience the scale and reflective light in your exact interior. Return with complete peace of mind if the proportions don't align with your space.",
};

/** Per-category editorial extras not stored in the catalogue API (copy from the Figma listing frames). */
export const categoryExtras: Record<string, CategoryExtras> = {
  mirrors: {
    shortName: "Mirrors",
    breadcrumb: "All Mirrors",
    assurance: "Zero-distortion optical standard",
    interstitial: {
      after: 6,
      eyebrow: "Atelier Engineering",
      title: "Engineered for Indian Coastal & Monsoon Climates",
      body: "Every mirror is cast with a multi-layered epoxy backing and sealed edges to guarantee rust prevention and zero black-edge degradation, even in humid high-salinity zones.",
      stats: [
        { value: "10 Yrs", label: "Silvering warranty" },
        { value: "IP54", label: "Moisture tested" },
      ],
    },
    customCard: {
      eyebrow: "Custom Architecture",
      title: "Require Non-Standard Dimensions?",
      body: "We craft site-specific mirrors up to 9 feet tall with custom arch radii, bespoke brass patina finishes, and architectural back-mount brackets.",
      cta: "Request Custom Quotation",
      href: "/custom-dimensions",
      note: "CAD drawings provided within 48 hours",
    },
    guarantees: [
      zeroBreakage,
      {
        title: "White-Glove Installation",
        body: "Complimentary expert drilling, wall anchoring, and hanging service across Delhi-NCR, Mumbai, Bangalore, Hyderabad, Chennai, and Kolkata.",
      },
      inHomeTrial,
      {
        title: "Pure Silver Reflection",
        body: "Crafted strictly with Saint-Gobain 5mm ultra-clear glass featuring genuine silver mirror backing without green tints or atmospheric warping.",
      },
    ],
  },
  "table-lamps": {
    shortName: "Table Lamps",
    breadcrumb: "All Table Lamps",
    assurance: "Architectural illumination",
    interstitial: {
      after: 2,
      eyebrow: "Circadian Balance",
      title: "Engineered for Gentle Atmospheric Evenings",
      body: "Every Pinnacle luminaire utilizes ultra-high CRI 95+ flicker-free diodes nestled behind hand-finished opal diffusers. Calibrated to soften evening fatigue and honor true interior tones.",
      stats: [
        { value: "CRI 95+", label: "True tone" },
        { value: "5-Yr", label: "Flicker-free shield" },
      ],
    },
    customCard: {
      eyebrow: "Hospitality & Residential Trade",
      title: "Require Custom Sizing or Architectural Batch Lighting?",
      body: "We partner with registered architects and interior designers across India with bespoke scale turnings, custom cords, and tailored wattage specs.",
      cta: "Request Bespoke Consultation",
      href: "/trade-program",
    },
    guarantees: [
      { ...zeroBreakage, body: "Every glass globe and ceramic body travels in reinforced foam suspension within custom timber frames." },
      {
        title: "White-Glove Delivery",
        body: "Specialized unboxing, placement, and preliminary bulb assembly handled across 48+ metropolitan hubs.",
      },
      { ...inHomeTrial, body: "Experience how the light fills your bedside or study ambiance. Return without hassle if scale or warmth feels off." },
      {
        title: "5-Year Luminaire Warranty",
        body: "Solid turned brass hardware, electronic dimmer boards, and hardwood joinery backed by our atelier workshop.",
      },
    ],
  },
};
