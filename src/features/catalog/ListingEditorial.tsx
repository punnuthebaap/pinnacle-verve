import { ButtonLink } from "@/components/ui/Button";
import type { CategoryExtras } from "@/content/site";

export function Interstitial({ block }: { block: NonNullable<CategoryExtras["interstitial"]> }) {
  return (
    <section className="bg-sand flex flex-col justify-between gap-6 p-8 md:flex-row md:items-center" aria-label={block.title}>
      <div className="flex max-w-lg flex-col gap-2">
        <p className="label-caps text-gold">{block.eyebrow}</p>
        <h2 className="font-display text-h2 text-ink">{block.title}</h2>
        <p className="text-body text-xs leading-5">{block.body}</p>
      </div>
      <dl className="flex gap-3">
        {block.stats.map((s) => (
          <div key={s.label} className="shadow-chip flex min-w-28 flex-col items-center gap-1 bg-white px-4 py-5 text-center">
            <dt className="text-4xs text-muted order-2 tracking-[0.08em] uppercase">{s.label}</dt>
            <dd className="font-display text-ink order-1 text-xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CustomCard({ card }: { card: NonNullable<CategoryExtras["customCard"]> }) {
  return (
    <section className="bg-sand flex h-full flex-col justify-between gap-6 p-6" aria-label={card.title}>
      <div className="flex flex-col gap-2">
        <p className="label-caps text-gold">{card.eyebrow}</p>
        <h2 className="font-display text-h3 text-ink">{card.title}</h2>
        <p className="text-body text-xs leading-[1.125rem]">{card.body}</p>
      </div>
      <div className="flex flex-col gap-2">
        <ButtonLink href={card.href}>{card.cta}</ButtonLink>
        {card.note && <p className="text-2xs text-muted text-center">{card.note}</p>}
      </div>
    </section>
  );
}

export function Guarantees({ items }: { items: CategoryExtras["guarantees"] }) {
  return (
    <section className="border-line bg-sand border-t py-14" aria-label="Our guarantees">
      <ul className="page-frame grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((g) => (
          <li key={g.title} className="shadow-chip flex flex-col gap-2 bg-white p-5">
            <h3 className="font-display text-ink text-lg">{g.title}</h3>
            <p className="text-body text-xs leading-[1.125rem]">{g.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
