import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Stars } from "@/components/ui/Stars";
import { collections, community, craftsmanship, pairings, pillars, rooms, sizeGuide } from "@/content/home";
import { getContact, whatsappHref } from "@/features/site/contact";
import { getHomeContent } from "@/features/site/content";

const sectionText = async (key: keyof Awaited<ReturnType<typeof getHomeContent>>["sections"]) => (await getHomeContent()).sections[key];

function Heading({ id, eyebrow, title, body, center }: { id: string; eyebrow: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={`flex max-w-2xl flex-col gap-2 ${center ? "mx-auto items-center text-center" : ""}`}>
      <p className="label-caps text-gold">{eyebrow}</p>
      <h2 id={id} className="font-display text-h1 text-ink">
        {title}
      </h2>
      {body && <p className="text-body text-sm leading-[1.375rem]">{body}</p>}
    </div>
  );
}

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="label-caps text-ink hover:text-bronze flex items-center gap-2">
      {children}
      <Image src="/icons/arrow-right.svg" alt="" width={10.6667} height={8} />
    </Link>
  );
}

export function Pillars() {
  return (
    <section aria-labelledby="pillars-title" className="page-frame py-12">
      {/* Visually hidden so the card headings (h3) don't skip a level after the hero's h1. */}
      <h2 id="pillars-title" className="sr-only">
        Why Pinnacle Verve
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p) => (
          <li key={p.title} className="rounded-card bg-sand flex gap-4 p-5">
            <span className="rounded-card bg-champagne/60 grid size-10 shrink-0 place-items-center">
              <Image src={p.icon} alt="" width={p.w} height={p.h} />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-display text-ink text-base">{p.title}</h3>
              <p className="text-muted text-xs leading-[1.125rem]">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function CollectionsBento() {
  const text = await sectionText("collections");
  return (
    <section className="page-frame flex flex-col gap-10 py-16" aria-labelledby="collections-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Heading id="collections-title" eyebrow={text.eyebrow} title={text.title} body={text.body || undefined} />
        <ArrowLink href={collections.link.href}>{collections.link.label}</ArrowLink>
      </div>
      {/* Figma bento: wide/narrow on the first row, narrow/wide on the second (5-column grid). */}
      <ul className="grid gap-4 md:grid-cols-5">
        {collections.tiles.map((t, i) => (
          <li key={t.title} className={`rounded-card relative h-90 overflow-hidden ${i === 0 || i === 3 ? "md:col-span-3" : "md:col-span-2"}`}>
            <Image src={t.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <div className="from-ink/80 via-ink/20 absolute inset-0 bg-linear-to-t to-transparent" />
            <div className="text-canvas absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-6">
              <p className="label-caps text-3xs text-champagne">{t.eyebrow}</p>
              <h3 className="font-display text-h2">{t.title}</h3>
              <p className="text-mist max-w-md text-xs leading-[1.125rem]">{t.body}</p>
              <Link href={t.href} className="rounded-pill label-caps text-3xs text-ink hover:bg-sand mt-2 bg-white px-4 py-2">
                {t.cta}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function Rooms() {
  const text = await sectionText("rooms");
  return (
    <section className="bg-sand py-24" aria-labelledby="rooms-title">
      <div className="page-frame flex flex-col gap-10">
        <Heading id="rooms-title" eyebrow={text.eyebrow} title={text.title} body={text.body || undefined} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.tiles.map((r) => (
            <li key={r.room} className="rounded-card relative aspect-[4/5] overflow-hidden">
              <Image src={r.image} alt="" fill sizes="(min-width: 1024px) 370px, 50vw" className="object-cover" />
              <div className="from-ink/80 via-ink/10 absolute inset-0 bg-linear-to-t to-transparent" />
              <div className="text-canvas absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5">
                <p className="label-caps text-3xs text-champagne">{r.eyebrow}</p>
                <h3 className="font-display text-h3">
                  <Link href={`/collections/mirrors?filter=room:${r.room}`} className="after:absolute after:inset-0">
                    {r.title}
                  </Link>
                </h3>
                <p className="text-mist text-xs leading-[1.125rem]">{r.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Pairings() {
  const text = await sectionText("pairings");
  return (
    <section className="page-frame flex flex-col gap-10 py-24" aria-labelledby="pairings-title">
      <Heading id="pairings-title" eyebrow={text.eyebrow} title={text.title} body={text.body || undefined} />
      <ul className="grid gap-6 md:grid-cols-3">
        {pairings.cards.map((c) => (
          <li key={c.title} className="rounded-card shadow-card relative flex flex-col overflow-hidden bg-white">
            <div className="bg-sand relative aspect-[4/3.6]">
              <Image src={c.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              <span className="rounded-pill bg-ink/80 text-3xs text-canvas absolute top-3 left-3 px-2 py-0.5">{c.badge}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <p className="label-caps text-3xs text-gold">{c.eyebrow}</p>
              <h3 className="font-display text-ink text-lg leading-6">{c.title}</h3>
              <p className="text-muted text-xs leading-[1.125rem]">{c.body}</p>
              <div className="border-line mt-auto flex justify-end border-t pt-3">
                <Link href={c.href} className="label-caps text-ink hover:text-bronze after:absolute after:inset-0">
                  Shop pair →
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function Craftsmanship() {
  const text = await sectionText("craftsmanship");
  return (
    <section className="page-frame grid items-center gap-12 py-24 lg:grid-cols-[calc(var(--spacing)*110)_1fr]" aria-labelledby="craft-title">
      <div className="relative">
        <div className="rounded-card shadow-card relative aspect-[4/5] overflow-hidden">
          <Image src={craftsmanship.image.src} alt={craftsmanship.image.alt} fill sizes="440px" className="object-cover" />
        </div>
        <div className="rounded-card shadow-card absolute right-4 -bottom-6 max-w-64 bg-white p-4">
          <p className="label-caps text-3xs text-gold">{craftsmanship.badge.title}</p>
          <p className="text-body mt-1 text-xs leading-[1.125rem]">{craftsmanship.badge.body}</p>
        </div>
      </div>
      <div className="flex flex-col gap-8">
        <Heading id="craft-title" eyebrow={text.eyebrow} title={text.title} body={text.body || undefined} />
        <ul className="grid gap-4 sm:grid-cols-2">
          {craftsmanship.features.map((f) => (
            <li key={f.title} className="rounded-card bg-sand flex flex-col gap-2 p-5">
              <span className="rounded-card grid size-8 place-items-center bg-white">
                <Image src={f.icon} alt="" width={f.w * 0.7} height={f.h * 0.7} />
              </span>
              <h3 className="font-display text-ink text-base">{f.title}</h3>
              <p className="text-muted text-xs leading-[1.125rem]">{f.body}</p>
            </li>
          ))}
        </ul>
        <ArrowLink href={craftsmanship.link.href}>{craftsmanship.link.label}</ArrowLink>
      </div>
    </section>
  );
}

export async function SizeGuideBanner() {
  const text = await sectionText("sizeGuide");
  return (
    <section className="page-frame py-12" aria-labelledby="size-title">
      <div className="rounded-card bg-night text-canvas shadow-card flex flex-col gap-6 p-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-xl flex-col gap-2">
          <p className="label-caps text-gold">{text.eyebrow}</p>
          <h2 id="size-title" className="font-display text-h2">
            {text.title}
          </h2>
          <p className="text-mist text-xs leading-5">{text.body}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Suspense fallback={null}>
            <WhatsAppButton />
          </Suspense>
          <Link href={sizeGuide.guide.href} className="label-caps rounded-card text-mist bg-white/10 px-6 py-3 text-center hover:bg-white/20">
            {sizeGuide.guide.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Shown only when a WhatsApp number is set in Admin → Settings; never blocks the page if the API is down. */
async function WhatsAppButton() {
  await connection();
  const { whatsappNumber } = await getContact().catch(() => ({ whatsappNumber: undefined }));
  if (!whatsappNumber) return null;
  return (
    <a
      href={whatsappHref(whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      className="label-caps rounded-card bg-gold text-ink hover:bg-champagne px-6 py-3 text-center"
    >
      {sizeGuide.whatsappLabel}
    </a>
  );
}

export async function Testimonials() {
  const content = await getHomeContent();
  const text = content.sections.testimonials;
  return (
    <section className="page-frame flex flex-col gap-10 py-24" aria-labelledby="stories-title">
      <Heading id="stories-title" eyebrow={text.eyebrow} title={text.title} body={text.body || undefined} center />
      <ul className="grid gap-6 md:grid-cols-3">
        {content.testimonials.map((t) => (
          <li key={t.name}>
            <figure className="rounded-card shadow-card flex h-full flex-col gap-4 bg-white p-6">
              <Stars rating={5} />
              <blockquote className="text-body flex-1 text-sm leading-[1.375rem] italic">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3">
                <span aria-hidden className="bg-champagne text-bronze grid size-9 place-items-center rounded-full text-xs font-semibold">
                  {t.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-ink text-sm">{t.name}</span>
                  <span className="text-2xs text-muted">{t.meta}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function Community() {
  const text = await sectionText("community");
  return (
    <section className="page-frame flex flex-col gap-6 pb-24" aria-labelledby="ugc-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="label-caps text-gold">{text.eyebrow}</p>
          <h2 id="ugc-title" className="font-display text-h2 text-ink">
            {text.title}
          </h2>
        </div>
        <a href={community.link.href} target="_blank" rel="noopener noreferrer" className="label-caps text-ink hover:text-bronze">
          {community.link.label} ↗
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {community.images.map((im) => (
          <li key={im.src} className="rounded-card bg-sand relative aspect-square overflow-hidden">
            <Image src={im.src} alt={im.alt} fill sizes="(min-width: 1024px) 220px, 45vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}
