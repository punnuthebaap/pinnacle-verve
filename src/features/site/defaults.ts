// Bundled storefront copy in the API's content shapes, and the page-body format. Safe to import from
// client components (no server-only code).
import * as home from "@/content/home";
import * as site from "@/content/site";
import type { Schemas } from "@/lib/api/client";

export type SiteContent = Schemas["SiteContent"];
export type HomeContent = Schemas["HomeContent"];
export type ContentPage = Schemas["ContentPage"];

/** The bundled copy, used until editors save their own (Admin → Content). */
export const siteDefaults: SiteContent = {
  announcement: site.announcement.messages,
  primaryNav: site.primaryNav,
  footerColumns: site.footerColumns,
  legalLinks: site.legalLinks,
  copyright: site.copyright,
  paymentBadges: site.paymentMethods,
};

const text = (s: { eyebrow: string; title: string; body?: string }) => ({ eyebrow: s.eyebrow, title: s.title, body: s.body ?? "" });

export const homeDefaults: HomeContent = {
  hero: {
    badge: home.hero.badge,
    titleBefore: home.hero.titleBefore,
    titleEmphasis: home.hero.titleEmphasis,
    titleAfter: home.hero.titleAfter,
    body: home.hero.body,
    assurances: home.hero.assurances,
  },
  sections: {
    collections: text(home.collections),
    bestSellers: text(home.bestSellers),
    rooms: text(home.rooms),
    pairings: text(home.pairings),
    craftsmanship: text(home.craftsmanship),
    sizeGuide: text(home.sizeGuide),
    testimonials: text(home.testimonials),
    community: text(home.community),
  },
  testimonials: home.testimonials.items,
};

export type Block = { kind: "heading"; text: string } | { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

/** Plain-text page bodies: blank lines separate blocks, "## " starts a heading, "- " lines form a list. */
export function parseBody(body: string): Block[] {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap((chunk): Block[] => {
      const lines = chunk.split("\n").map((l) => l.trim());
      if (lines.length === 1 && lines[0].startsWith("## ")) return [{ kind: "heading", text: lines[0].slice(3).trim() }];
      if (lines.every((l) => l.startsWith("- "))) return [{ kind: "list", items: lines.map((l) => l.slice(2).trim()) }];
      if (lines[0].startsWith("## ")) {
        return [
          { kind: "heading", text: lines[0].slice(3).trim() },
          { kind: "paragraph", text: lines.slice(1).join(" ") },
        ];
      }
      return [{ kind: "paragraph", text: lines.join(" ") }];
    });
}
