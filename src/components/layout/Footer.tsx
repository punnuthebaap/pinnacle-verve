import Link from "next/link";
import { getSiteContent } from "@/features/site/content";
import { Newsletter } from "./Newsletter";

export async function Footer() {
  const { copyright, footerColumns, legalLinks, paymentBadges } = await getSiteContent();
  return (
    <footer className="border-line bg-sand border-t pt-24 pb-16">
      <div className="page-frame flex flex-col gap-24">
        <Newsletter />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <h2 className="border-line label-caps text-ink border-b pb-2">{col.title}</h2>
              <ul className="flex flex-col gap-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-body hover:text-ink text-sm leading-[1.375rem]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-4">
            <h2 className="border-line label-caps text-ink border-b pb-2">Pan-India Assurance</h2>
            <p className="text-body max-w-60 text-xs leading-[1.125rem]">
              Every piece arrives in a reinforced timber crate with multi-tier foam suspension, managed end-to-end by specialized artisans.
            </p>
            <div className="flex flex-col gap-1 pt-2">
              <h3 className="text-2xs text-ink leading-4 font-semibold tracking-[0.05em] uppercase">Verified Payment Gateways</h3>
              <ul className="text-2xs text-muted flex flex-wrap gap-x-1.5 leading-[1.375rem] tracking-[0.025em] uppercase">
                {paymentBadges.map((m, i) => (
                  <li key={m}>
                    {m}
                    {i < paymentBadges.length - 1 && <span aria-hidden> •</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-line flex flex-col gap-4 border-t pt-10 md:flex-row md:items-center md:justify-between">
          <p className="text-muted text-xs leading-[1.125rem]">{copyright}</p>
          <ul className="flex flex-wrap gap-6">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-3xs text-muted hover:text-ink leading-4 font-semibold tracking-[0.1em] uppercase">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
