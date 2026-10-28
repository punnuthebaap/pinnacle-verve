import Image from "next/image";
import Link from "next/link";
import { CartButton } from "@/features/cart/CartButton";
import { getSiteContent } from "@/features/site/content";
import { AnnouncementBar } from "./AnnouncementBar";

// Canonical header = logo-left variant from the listing/product frames (decision D9).
export async function Header() {
  const { primaryNav } = await getSiteContent();
  return (
    <header className="bg-canvas/90 shadow-header sticky top-0 z-30 backdrop-blur-[6px]">
      <AnnouncementBar />
      <div className="page-frame flex h-19 items-center justify-between gap-6">
        <Link href="/" className="font-display text-h3 text-ink leading-[1.375rem] tracking-[0.1em] uppercase">
          Pinnacle Verve
        </Link>
        <nav aria-label="Primary" className="max-lg:hidden">
          <ul className="flex items-center gap-6">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="label-caps text-body hover:text-ink block py-3">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <IconLink href="/search" label="Search" src="/icons/search.svg" w={15} h={15} />
          <IconLink href="/wishlist" label="Saved items" src="/icons/heart.svg" w={16.6667} h={15.2917} />
          <CartButton />
        </div>
      </div>
    </header>
  );
}

function IconLink({ href, label, src, w, h }: { href: string; label: string; src: string; w: number; h: number }) {
  return (
    <Link href={href} aria-label={label} className="grid size-[2.75rem] place-items-center hover:opacity-70">
      <Image src={src} alt="" width={w} height={h} />
    </Link>
  );
}
