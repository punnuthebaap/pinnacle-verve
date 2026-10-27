import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ProductDetail } from "@/lib/api/client";

/** "Architectural Spec Sheet": dimension drawing + facts card and an accordion of spec sections. */
export function SpecSheet({ product, drawing }: { product: ProductDetail; drawing?: ProductDetail["images"][number] }) {
  if (product.specs.length === 0 && product.facts.length === 0) return null;
  return (
    <section className="bg-sand py-20" aria-labelledby="spec-title">
      <div className="page-frame flex flex-col gap-12">
        <SectionHeading id="spec-title" eyebrow="Architectural Spec Sheet" title="Engineered with Sculptural Precision." />
        <div className="grid gap-6 lg:grid-cols-[calc(var(--spacing)*95)_1fr]">
          {(drawing || product.facts.length > 0) && (
            <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card">
              <p className="label-caps tracking-[0.05em] text-ink">Profile elevation &amp; cleat center</p>
              {drawing && (
                <div className="relative aspect-square overflow-hidden bg-canvas">
                  <Image src={drawing.url} alt={drawing.alt} fill sizes="340px" className="object-contain" />
                </div>
              )}
              {product.facts.length > 0 && (
                <dl className="grid grid-cols-2 gap-2">
                  {product.facts.map((f) => (
                    <div key={f.label} className="flex flex-col bg-sand px-3 py-2">
                      <dt className="text-2xs text-muted">{f.label}</dt>
                      <dd className="text-sm font-semibold text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
          <div className="flex flex-col gap-2">
            {product.specs.map((s, i) => (
              <details key={s.title} open={i === 0} className="group rounded-card bg-white shadow-chip">
                <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-base font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {s.title}
                  <span aria-hidden className="transition-transform group-open:rotate-180">
                    ⌄
                  </span>
                </summary>
                <div className="flex flex-col gap-3 px-5 pb-5">
                  <p className="text-sm leading-[1.375rem] text-body">{s.body}</p>
                  {s.bullets.length > 0 && (
                    <ul className="flex flex-col gap-1 text-xs leading-[1.125rem] text-muted">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-gold" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
