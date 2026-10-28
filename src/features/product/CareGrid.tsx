import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ProductDetail } from "@/lib/api/client";

export function CareGrid({ care }: { care: ProductDetail["care"] }) {
  if (care.length === 0) return null;
  return (
    <section className="border-line bg-sand border-t py-20" aria-labelledby="care-title">
      <div className="page-frame flex flex-col gap-12">
        <SectionHeading id="care-title" eyebrow="Heirloom Preservation" title="Care Instructions & Maintenance" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {care.map((c) => (
            <li key={c.title} className="rounded-card shadow-chip flex flex-col gap-2 bg-white p-6">
              <p className="label-caps text-3xs text-bronze">{c.eyebrow}</p>
              <h3 className="text-ink text-lg font-medium">{c.title}</h3>
              <p className="text-muted text-xs leading-[1.125rem]">{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
