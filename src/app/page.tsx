import { ButtonLink } from "@/components/ui/Button";

// Interim homepage: the full editorial homepage is milestone M3.
export default function Home() {
  return (
    <section className="bg-sand">
      <div className="page-frame flex min-h-[560px] flex-col justify-center gap-6 py-24">
        <p className="w-fit rounded-pill bg-white px-3 py-1 label-caps text-[10px] text-ink shadow-chip">New Atelier Release</p>
        <h1 className="max-w-2xl font-display text-display text-ink">
          Reflections &amp; Illuminations that <em className="text-bronze">elevate</em> your space.
        </h1>
        <p className="max-w-xl text-base leading-7 text-body">
          Thoughtfully sculpted architectural mirrors and artisanal table lamps, designed with high-clarity 5mm copper-free silvered glass and
          hand-turned solid brass for discerning modern Indian homes.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/collections/mirrors">Explore Mirrors</ButtonLink>
          <ButtonLink href="/collections/table-lamps" variant="secondary">
            Explore Table Lamps
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
