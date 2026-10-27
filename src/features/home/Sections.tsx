import Image from "next/image";
import Link from "next/link";
import { Stars } from "@/components/ui/Stars";
import { collections, community, craftsmanship, pairings, pillars, rooms, sizeGuide, testimonials } from "@/content/home";

function Heading({ id, eyebrow, title, body, center }: { id: string; eyebrow: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={`flex max-w-2xl flex-col gap-2 ${center ? "mx-auto items-center text-center" : ""}`}>
      <p className="label-caps text-gold">{eyebrow}</p>
      <h2 id={id} className="font-display text-h1 text-ink">
        {title}
      </h2>
      {body && <p className="text-sm leading-[1.375rem] text-body">{body}</p>}
    </div>
  );
}

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2 label-caps text-ink hover:text-bronze">
      {children}
      <Image src="/icons/arrow-right.svg" alt="" width={10.6667} height={8} />
    </Link>
  );
}

export function Pillars() {
  return (
    <section aria-label="Why Pinnacle Verve" className="page-frame py-12">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p) => (
          <li key={p.title} className="flex gap-4 rounded-card bg-sand p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-card bg-champagne/60">
              <Image src={p.icon} alt="" width={p.w} height={p.h} />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-display text-base text-ink">{p.title}</h3>
              <p className="text-xs leading-[1.125rem] text-muted">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CollectionsBento() {
  return (
    <section className="page-frame flex flex-col gap-10 py-16" aria-labelledby="collections-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Heading id="collections-title" eyebrow={collections.eyebrow} title={collections.title} />
        <ArrowLink href={collections.link.href}>{collections.link.label}</ArrowLink>
      </div>
      {/* Figma bento: wide/narrow on the first row, narrow/wide on the second (5-column grid). */}
      <ul className="grid gap-4 md:grid-cols-5">
        {collections.tiles.map((t, i) => (
          <li key={t.title} className={`relative h-90 overflow-hidden rounded-card ${i === 0 || i === 3 ? "md:col-span-3" : "md:col-span-2"}`}>
            <Image src={t.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-6 text-canvas">
              <p className="label-caps text-3xs text-champagne">{t.eyebrow}</p>
              <h3 className="font-display text-h2">{t.title}</h3>
              <p className="max-w-md text-xs leading-[1.125rem] text-mist">{t.body}</p>
              <Link href={t.href} className="mt-2 rounded-pill bg-white px-4 py-2 label-caps text-3xs text-ink hover:bg-sand">
                {t.cta}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Rooms() {
  return (
    <section className="bg-sand py-24" aria-labelledby="rooms-title">
      <div className="page-frame flex flex-col gap-10">
        <Heading id="rooms-title" eyebrow={rooms.eyebrow} title={rooms.title} body={rooms.body} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.tiles.map((r) => (
            <li key={r.room} className="relative aspect-[4/5] overflow-hidden rounded-card">
              <Image src={r.image} alt="" fill sizes="(min-width: 1024px) 370px, 50vw" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 text-canvas">
                <p className="label-caps text-3xs text-champagne">{r.eyebrow}</p>
                <h3 className="font-display text-h3">
                  <Link href={`/collections/mirrors?filter=room:${r.room}`} className="after:absolute after:inset-0">
                    {r.title}
                  </Link>
                </h3>
                <p className="text-xs leading-[1.125rem] text-mist">{r.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Pairings() {
  return (
    <section className="page-frame flex flex-col gap-10 py-24" aria-labelledby="pairings-title">
      <Heading id="pairings-title" eyebrow={pairings.eyebrow} title={pairings.title} body={pairings.body} />
      <ul className="grid gap-6 md:grid-cols-3">
        {pairings.cards.map((c) => (
          <li key={c.title} className="relative flex flex-col overflow-hidden rounded-card bg-white shadow-card">
            <div className="relative aspect-[4/3.6] bg-sand">
              <Image src={c.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              <span className="absolute top-3 left-3 rounded-pill bg-ink/80 px-2 py-0.5 text-3xs text-canvas">{c.badge}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <p className="label-caps text-3xs text-gold">{c.eyebrow}</p>
              <h3 className="font-display text-lg leading-6 text-ink">{c.title}</h3>
              <p className="text-xs leading-[1.125rem] text-muted">{c.body}</p>
              <div className="mt-auto flex justify-end border-t border-line pt-3">
                <Link href={c.href} className="label-caps text-ink after:absolute after:inset-0 hover:text-bronze">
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

export function Craftsmanship() {
  return (
    <section className="page-frame grid items-center gap-12 py-24 lg:grid-cols-[calc(var(--spacing)*110)_1fr]" aria-labelledby="craft-title">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card shadow-card">
          <Image src={craftsmanship.image.src} alt={craftsmanship.image.alt} fill sizes="440px" className="object-cover" />
        </div>
        <div className="absolute right-4 -bottom-6 max-w-64 rounded-card bg-white p-4 shadow-card">
          <p className="label-caps text-3xs text-gold">{craftsmanship.badge.title}</p>
          <p className="mt-1 text-xs leading-[1.125rem] text-body">{craftsmanship.badge.body}</p>
        </div>
      </div>
      <div className="flex flex-col gap-8">
        <Heading id="craft-title" eyebrow={craftsmanship.eyebrow} title={craftsmanship.title} body={craftsmanship.body} />
        <ul className="grid gap-4 sm:grid-cols-2">
          {craftsmanship.features.map((f) => (
            <li key={f.title} className="flex flex-col gap-2 rounded-card bg-sand p-5">
              <span className="grid size-8 place-items-center rounded-card bg-white">
                <Image src={f.icon} alt="" width={f.w * 0.7} height={f.h * 0.7} />
              </span>
              <h3 className="font-display text-base text-ink">{f.title}</h3>
              <p className="text-xs leading-[1.125rem] text-muted">{f.body}</p>
            </li>
          ))}
        </ul>
        <ArrowLink href={craftsmanship.link.href}>{craftsmanship.link.label}</ArrowLink>
      </div>
    </section>
  );
}

export function SizeGuideBanner() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER; // business number pending (ROADMAP B11)
  return (
    <section className="page-frame py-12" aria-labelledby="size-title">
      <div className="flex flex-col gap-6 rounded-card bg-night p-10 text-canvas shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-xl flex-col gap-2">
          <p className="label-caps text-gold">{sizeGuide.eyebrow}</p>
          <h2 id="size-title" className="font-display text-h2">
            {sizeGuide.title}
          </h2>
          <p className="text-xs leading-5 text-mist">{sizeGuide.body}</p>
        </div>
        <div className="flex flex-col gap-2">
          {whatsapp && (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="label-caps rounded-card bg-gold px-6 py-3 text-center text-ink hover:bg-champagne">
              {sizeGuide.whatsappLabel}
            </a>
          )}
          <Link href={sizeGuide.guide.href} className="label-caps rounded-card bg-white/10 px-6 py-3 text-center text-mist hover:bg-white/20">
            {sizeGuide.guide.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="page-frame flex flex-col gap-10 py-24" aria-labelledby="stories-title">
      <Heading id="stories-title" eyebrow={testimonials.eyebrow} title={testimonials.title} body={testimonials.body} center />
      <ul className="grid gap-6 md:grid-cols-3">
        {testimonials.items.map((t) => (
          <li key={t.name}>
            <figure className="flex h-full flex-col gap-4 rounded-card bg-white p-6 shadow-card">
              <Stars rating={5} />
              <blockquote className="flex-1 text-sm leading-[1.375rem] text-body italic">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3">
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-champagne text-xs font-semibold text-bronze">
                  {t.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-sm text-ink">{t.name}</span>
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

export function Community() {
  return (
    <section className="page-frame flex flex-col gap-6 pb-24" aria-labelledby="ugc-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="label-caps text-gold">{community.eyebrow}</p>
          <h2 id="ugc-title" className="font-display text-h2 text-ink">
            {community.title}
          </h2>
        </div>
        <a href={community.link.href} target="_blank" rel="noopener noreferrer" className="label-caps text-ink hover:text-bronze">
          {community.link.label} ↗
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {community.images.map((im) => (
          <li key={im.src} className="relative aspect-square overflow-hidden rounded-card bg-sand">
            <Image src={im.src} alt={im.alt} fill sizes="(min-width: 1024px) 220px, 45vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}
