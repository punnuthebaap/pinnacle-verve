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
            <div className="rounded-card shadow-card flex flex-col gap-4 bg-white p-6">
              <p className="label-caps text-ink tracking-[0.05em]">Profile elevation &amp; cleat center</p>
              {drawing && (
                <div className="bg-canvas relative aspect-square overflow-hidden">
                  <Image src={drawing.url} alt={drawing.alt} fill sizes="340px" className="object-contain" />
                </div>
              )}
              {product.facts.length > 0 && (
                <dl className="grid grid-cols-2 gap-2">
                  {product.facts.map((f) => (
                    <div key={f.label} className="bg-sand flex flex-col px-3 py-2">
                      <dt className="text-2xs text-muted">{f.label}</dt>
                      <dd className="text-ink text-sm font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
          <div className="flex flex-col gap-2">
            {product.specs.map((s, i) => (
              <details key={s.title} open={i === 0} className="group rounded-card shadow-chip bg-white">
                <summary className="text-ink flex cursor-pointer list-none items-center justify-between px-5 py-4 text-base font-medium [&::-webkit-details-marker]:hidden">
                  {s.title}
                  <span aria-hidden className="transition-transform group-open:rotate-180">
                    ⌄
                  </span>
                </summary>
                <div className="flex flex-col gap-3 px-5 pb-5">
                  <p className="text-body text-sm leading-[1.375rem]">{s.body}</p>
                  {s.bullets.length > 0 && (
                    <ul className="text-muted flex flex-col gap-1 text-xs leading-[1.125rem]">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span aria-hidden className="bg-gold mt-1.5 size-1 shrink-0 rounded-full" />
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
