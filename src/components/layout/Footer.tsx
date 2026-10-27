import Link from "next/link";
import { copyright, footerColumns, legalLinks, paymentMethods } from "@/content/site";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="border-t border-line bg-sand pt-24 pb-16">
      <div className="page-frame flex flex-col gap-24">
        <Newsletter />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <h2 className="border-b border-line pb-2 label-caps text-ink">{col.title}</h2>
              <ul className="flex flex-col gap-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm leading-[1.375rem] text-body hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-4">
            <h2 className="border-b border-line pb-2 label-caps text-ink">Pan-India Assurance</h2>
            <p className="max-w-60 text-xs leading-[1.125rem] text-body">
              Every piece arrives in a reinforced timber crate with multi-tier foam suspension, managed end-to-end by specialized artisans.
            </p>
            <div className="flex flex-col gap-1 pt-2">
              <h3 className="text-2xs leading-4 font-semibold tracking-[0.05em] text-ink uppercase">Verified Payment Gateways</h3>
              <ul className="flex flex-wrap gap-x-1.5 text-2xs leading-[1.375rem] tracking-[0.025em] text-muted uppercase">
                {paymentMethods.map((m, i) => (
                  <li key={m}>
                    {m}
                    {i < paymentMethods.length - 1 && <span aria-hidden> •</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-line pt-10 md:flex-row md:items-center md:justify-between">
          <p className="text-xs leading-[1.125rem] text-muted">{copyright}</p>
          <ul className="flex flex-wrap gap-6">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-3xs leading-4 font-semibold tracking-[0.1em] text-muted uppercase hover:text-ink">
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
