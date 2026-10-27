import { ShopChrome } from "@/components/layout/ShopChrome";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <ShopChrome>
      <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-24">
        <p className="label-caps text-gold">404</p>
        <h1 className="font-display text-h1 text-ink">This piece isn&apos;t in our archive.</h1>
        <p className="text-body text-sm">The page may have moved, or the design is no longer available.</p>
        <ButtonLink href="/collections">Browse collections</ButtonLink>
      </section>
    </ShopChrome>
  );
}
