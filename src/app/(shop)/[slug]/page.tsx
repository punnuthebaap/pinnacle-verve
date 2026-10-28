import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { pendingPages } from "@/content/site";
import { getContentPage } from "@/features/site/content";
import { parseBody } from "@/features/site/defaults";

// Content pages (Admin → Content → Pages). Until a page is published, a branded placeholder is shown.
export function generateStaticParams() {
  return Object.keys(pendingPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = pendingPages[slug] ? await getContentPage(slug) : null;
  return page ? { title: page.title, alternates: { canonical: `/${slug}` } } : { title: pendingPages[slug], robots: { index: false } };
}

// params are read inside Suspense so the page can be regenerated when editors publish (tag "content").
export default function ContentRoute(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="page-frame bg-sand min-h-[50vh] animate-pulse py-24" aria-busy="true" />}>
      <ContentView {...props} />
    </Suspense>
  );
}

async function ContentView({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const title = pendingPages[slug];
  if (!title) notFound();
  const page = await getContentPage(slug);
  if (!page) {
    return (
      <section className="page-frame flex min-h-[50vh] flex-col items-start justify-center gap-4 py-24">
        <p className="label-caps text-gold">Atelier in progress</p>
        <h1 className="font-display text-h1 text-ink">{title}</h1>
        <p className="text-body max-w-xl text-sm leading-[1.375rem]">This page is being prepared by our studio. In the meantime, explore the collections.</p>
        <ButtonLink href="/collections">Browse collections</ButtonLink>
      </section>
    );
  }
  return (
    <article className="page-frame flex max-w-3xl flex-col gap-5 py-20">
      <h1 className="font-display text-h1 text-ink">{page.title}</h1>
      <p className="text-2xs text-muted">
        Last updated {new Date(page.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
      </p>
      {parseBody(page.body).map((b, i) =>
        b.kind === "heading" ? (
          <h2 key={i} className="font-display text-h3 text-ink mt-4">
            {b.text}
          </h2>
        ) : b.kind === "list" ? (
          <ul key={i} className="text-body flex list-disc flex-col gap-1 pl-5 text-sm leading-[1.375rem]">
            {b.items.map((it, j) => (
              <li key={j}>{it}</li>
            ))}
          </ul>
        ) : (
          <p key={i} className="text-body text-sm leading-[1.375rem]">
            {b.text}
          </p>
        ),
      )}
    </article>
  );
}
