import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ProductDetail } from "@/lib/api/client";

export function CareGrid({ care }: { care: ProductDetail["care"] }) {
  if (care.length === 0) return null;
  return (
    <section className="border-t border-line bg-sand py-20" aria-labelledby="care-title">
      <div className="page-frame flex flex-col gap-12">
        <SectionHeading id="care-title" eyebrow="Heirloom Preservation" title="Care Instructions & Maintenance" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {care.map((c) => (
            <li key={c.title} className="flex flex-col gap-2 rounded-card bg-white p-6 shadow-chip">
              <p className="label-caps text-3xs text-bronze">{c.eyebrow}</p>
              <h3 className="text-lg font-medium text-ink">{c.title}</h3>
              <p className="text-xs leading-[1.125rem] text-muted">{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
