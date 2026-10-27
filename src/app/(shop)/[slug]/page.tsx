import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { pendingPages } from "@/content/site";

// Branded placeholder for navigation targets that have no approved design/copy yet.
export function generateStaticParams() {
  return Object.keys(pendingPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: pendingPages[slug], robots: { index: false } };
}

export default async function PendingPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const title = pendingPages[slug];
  if (!title) notFound();
  return (
    <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-24">
      <p className="label-caps text-gold">Atelier in progress</p>
      <h1 className="font-display text-h1 text-ink">{title}</h1>
      <p className="max-w-xl text-sm leading-[1.375rem] text-body">This page is being prepared by our studio. In the meantime, explore the collections.</p>
      <ButtonLink href="/collections">Browse collections</ButtonLink>
    </section>
  );
}
