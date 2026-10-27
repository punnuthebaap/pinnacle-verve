// Homepage copy from the Figma "Homepage" frame (145:9640). Images reuse product photography until
// dedicated editorial imagery is supplied (ROADMAP B6/B10). Product prices are always live from the API.

const img = (slug: string) => `/images/products/${slug}.jpg`;

export const hero = {
  badge: "New Atelier Release",
  titleBefore: "Reflections & Illuminations that",
  titleEmphasis: "elevate",
  titleAfter: "your space.",
  body: "Thoughtfully sculpted architectural mirrors and artisanal table lamps, designed with high-clarity 5mm copper-free silvered glass and hand-turned solid brass for discerning modern Indian homes.",
  ctas: [
    { label: "Explore Mirrors", href: "/collections/mirrors", variant: "primary" as const },
    { label: "Explore Table Lamps", href: "/collections/table-lamps", variant: "secondary" as const },
  ],
  assurances: ["Pan-India Free Shipping", "Zero-Breakage Guarantee", "Custom Sizes Available"],
  featuredSlug: "contour-architectural-vanity-mirror",
  image: { src: img("contour-architectural-vanity-mirror"), alt: "Contour Architectural Vanity Mirror above a stone basin" },
  curatorNote: {
    quote: "An organic silhouette that softens architectural lines and captures diffused morning daylight.",
    author: "S. Verma, Lead Architect, Mumbai",
  },
};

export const pillars = [
  { icon: "/icons/shield.svg", w: 14.6667, h: 18.3333, title: "Ultra-HD 5mm Glass", body: "Copper-free silvered float glass with zero funhouse distortion and true colour fidelity." },
  { icon: "/icons/crate.svg", w: 16.5, h: 18.3333, title: "Pan-India Timber Crating", body: "5-tier reinforced shatterproof wooden crate packaging with full transit loss insurance." },
  { icon: "/icons/check-circle.svg", w: 15, h: 17, title: "7-Day In-Home Trial", body: "Style it in your space. Free replacements and instant doorstep pickup if not 100% smitten." },
  { icon: "/icons/payment.svg", w: 16.5, h: 12, title: "0% No-Cost EMI & UPI", body: "Flexible 3, 6, and 9-month plans with major Indian banks, GPay, PhonePe, and GST billing." },
];

export const collections = {
  eyebrow: "Architectural Curations",
  title: "Two Atelier Disciplines: Sculpted Mirrors & Articulated Luminaires",
  link: { label: "View all series", href: "/collections" },
  tiles: [
    {
      eyebrow: "The Wabi-Sabi Sanctuary",
      title: "The Organic & Fluid Mirrors",
      body: "Asymmetrical silhouettes framed in reclaimed natural teak, honoring organic irregularities.",
      cta: "Discover Fluid Forms",
      href: "/collections/mirrors?filter=shape:organic-freeform",
      image: img("driftwood-solstice"),
    },
    {
      eyebrow: "Atmospheric Illumination",
      title: "Architectural Luminaires",
      body: "The Aurelia Arc & Spun Opal Glass series, balancing delicate curves with radiant task lighting.",
      cta: "View Luminaires",
      href: "/collections/table-lamps",
      image: img("aurelia-arc-desk-lamp"),
    },
    {
      eyebrow: "Bespoke Diptych",
      title: "The Biomorphic Duet",
      body: "Paired organic brass silhouettes that interact dynamically over consoles and credenzas.",
      cta: "Explore Duets",
      href: "/collections/mirrors?filter=shape:statement-duets",
      image: img("biomorphic-duet"),
    },
    {
      eyebrow: "Tactile Illumination",
      title: "Sculptural Ceramic & Wood Lamps",
      body: "The Komorebi & Sylva collections, merging hand-lathed walnut pedestals with glowing etched diffuser cores.",
      cta: "Shop Table Lamps",
      href: "/collections/table-lamps?filter=form:dome-mushroom",
      image: img("komorebi-walnut-luminaire"),
    },
  ],
};

export const bestSellers = {
  eyebrow: "Atelier Favorites",
  title: "Most Coveted Signatures",
  tabs: [
    { key: "all", label: "All Signatures", query: {} },
    { key: "mirrors", label: "Architectural Mirrors", query: { category: "mirrors" } },
    { key: "lamps", label: "Table Lamps", query: { category: "table-lamps" } },
    { key: "organic", label: "Organic & Wabi", query: { category: "mirrors", filter: ["shape:organic-freeform"] } },
  ],
  transit: {
    title: "Transit Breakage Covered 100%",
    body: "Any accidental chip or shatter in transit is replaced without argument in 48 hours.",
    link: { label: "Read transit guarantee", href: "/transit-insurance" },
  },
};

export const rooms = {
  eyebrow: "Atmospheres",
  title: "Curate Room by Room",
  body: "Each living environment carries unique proportion, natural light angles, and moisture conditions.",
  tiles: [
    { eyebrow: "Sanctuary", title: "Living Room", room: "living-room", image: img("zenith-minimalist-round"), body: "Grand architectural statements capturing diffused afternoon daylight and spacious silhouettes." },
    { eyebrow: "Moisture-Proof", title: "Powder Room", room: "powder-room", image: img("contour-architectural-vanity-mirror"), body: "Engineered anti-fog backlighting tailored for high-humidity stone vanity enclosures." },
    { eyebrow: "Full Wardrobe", title: "Dressing Suite", room: "dressing-suite", image: img("pinnacle-arc-supreme"), body: "Full-height architectural arches designed for true reflection proportions and personal styling." },
    { eyebrow: "First Impressions", title: "Grand Foyer", room: "grand-foyer", image: img("biomorphic-duet"), body: "Sculpted diptychs that welcome guests with elevated warmth and tactile materiality." },
    { eyebrow: "Serenity", title: "Master Bed", room: "master-bed", image: img("driftwood-solstice"), body: "Gentle live-edge timber profiles cultivating grounded tranquility and morning calm." },
  ],
};

// Bundle ("set starting from") prices are not modelled yet (ROADMAP B4), so cards link to the lead piece.
export const pairings = {
  eyebrow: "Atelier Pairings",
  title: "Harmonious Compositions: Mirror & Luminaire Pairings",
  body: "Designed in architectural dialogue. How our signature copper-free mirrors reflect and amplify the warm, diffused glow of artisanal table lamps across living rooms, consoles, and bedside sanctuaries.",
  cards: [
    {
      badge: "The Foyer Pairing",
      eyebrow: "Warm Credenza Composition",
      title: "The Komorebi Luminaire & Biomorphic Duet",
      body: "Hand-turned dark walnut pedestal cast against organic brass-framed mirrors, creating layered shadows in entryway corridors.",
      image: img("komorebi-walnut-luminaire"),
      href: "/products/komorebi-walnut-luminaire",
    },
    {
      badge: "Bedside Sanctuary",
      eyebrow: "Evening Ambient Reading",
      title: "The Fluted Opal Capsule & Arch Mirror",
      body: "Gentle 2700K fluted glass luminescence that reflects across bedroom arches for soft, eye-soothing nighttime reading.",
      image: img("lantern-fluted-night-lamp"),
      href: "/products/lantern-fluted-night-lamp",
    },
    {
      badge: "Powder Suite",
      eyebrow: "Solid Brass Symmetry",
      title: "The Luna Stem & Contour Backlit Vanity",
      body: "Surgical anti-fog clarity meets balanced side illumination, eliminating facial shadows at wash basins.",
      image: img("solstice-globe-luminaire"),
      href: "/products/contour-architectural-vanity-mirror",
    },
  ],
};

export const craftsmanship = {
  eyebrow: "Engineering & Artistry",
  title: "The Pinnacle Standard",
  body: "Every mirror is built to withstand extreme Indian microclimates—from coastal humid monsoons in Mumbai to northern dry summers.",
  image: { src: img("biomorphic-duet"), alt: "Two organic brass mirrors above a reclaimed timber bench" },
  badge: {
    title: "Saint-Gobain Mirror Grade",
    body: "5mm ultra-clear float glass with high-density anti-corrosion silver coating that prevents black edges caused by humidity.",
  },
  features: [
    { icon: "/icons/drop.svg", w: 18.6667, h: 23.3333, title: "Marine-Grade Moisture Seal", body: "Multi-layer hydrophobic barrier on the mirror back stops desilvering in damp bathrooms." },
    { icon: "/icons/compass.svg", w: 10.0833, h: 16.5, title: "French Cleat Hanging", body: "Heavy-gauge interlocking aluminium brackets distribute weight flush and level against brick or drywall." },
    { icon: "/icons/sun.svg", w: 13.75, h: 13.75, title: "CNC Waterjet Edging", body: "Diamond-honed, hand-polished radiuses eliminate micro-chips and provide a smooth touch." },
    { icon: "/icons/crate.svg", w: 16.5, h: 18.3333, title: "Kiln-Dried Solid Hardwood", body: "Ethically harvested teak and ash wood seasoned to prevent warping, cracking, or termite decay." },
  ],
  link: { label: "Read our full provenance report", href: "/craftsmanship" },
};

export const sizeGuide = {
  eyebrow: "Dimension Assistance",
  title: "Unsure of the Right Scale for Your Wall?",
  body: "Share a photo of your console or powder room. Our Bangalore design studio will produce a free 3D scale overlay within 3 hours.",
  whatsappLabel: "WhatsApp Floor Stylist",
  guide: { label: "Open Interactive Size Guide", href: "/size-guide" },
};

// Placeholder testimonials from the design mock-up; replace with real, consented quotes before launch (ROADMAP B6).
export const testimonials = {
  eyebrow: "Collector Stories",
  title: "In Extraordinary Indian Homes",
  body: "Read what architects, collectors, and contemporary homeowners share after living with Pinnacle pieces.",
  items: [
    {
      quote: "The Biomorphic Duet completely redefined our Malabar Hill apartment foyer. The packing crate was so solid it took 15 minutes to unscrew—zero transit risk. Unbelievable clarity.",
      name: "Ananya Kothari",
      meta: "South Mumbai • Verified Collector",
    },
    {
      quote: "As an interior designer along Golf Course Road, finding mirrors with authentic brushed brass bezels and non-warping wooden backings in India was tough until Pinnacle. Superb craftsmanship.",
      name: "Raghav Malhotra",
      meta: "Gurgaon • Interior Architect",
    },
    {
      quote: "The anti-fog backlit mirror transformed our master bath in Indiranagar. The French cleat mount made installation painless. Well worth every rupee.",
      name: "Priya Sundaram",
      meta: "Bengaluru • Verified Collector",
    },
  ],
};

export const community = {
  eyebrow: "#PinnacleInYourSpace",
  title: "Styled by You Across India",
  link: { label: "Follow @pinnacleverve", href: "https://www.instagram.com/pinnacleverve/" },
  images: ["biomorphic-duet", "pinnacle-arc-supreme", "driftwood-solstice", "contour-architectural-vanity-mirror", "palermo-fluted-walnut"].map((s) => ({
    src: img(s),
    alt: "Pinnacle Verve piece styled in a customer's home",
  })),
};
