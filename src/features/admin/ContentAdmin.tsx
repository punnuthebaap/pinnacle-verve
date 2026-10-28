"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { pendingPages } from "@/content/site";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { homeDefaults, parseBody, siteDefaults } from "@/features/site/defaults";
import { PageTitle } from "./AdminShell";
import { ListEditor } from "./catalog/ListEditor";
import { dateTime } from "./orders/labels";
import { can, useAdmin } from "./session";
import { Field, NoticeBar, Panel, TextArea, Toggle, type Notice } from "./ui";

type Site = Schemas["SiteContent"];
type Home = Schemas["HomeContent"];
type Link = Schemas["ContentLink"];
type Tab = "site" | "home" | "pages";
type Saved = { updatedAt: string; updatedBy?: string } | null;

const TABS: { value: Tab; label: string }[] = [
  { value: "site", label: "Header & footer" },
  { value: "home", label: "Homepage" },
  { value: "pages", label: "Pages" },
];

const LINK_HINT = "A site path like /collections, or an https://, mailto: or tel: link";

function savedNote(saved: Saved) {
  return saved
    ? `Last saved ${dateTime.format(new Date(saved.updatedAt))}${saved.updatedBy ? ` by ${saved.updatedBy}` : ""}.`
    : "Showing the storefront's built-in copy. Saving stores your version.";
}

export function ContentAdmin() {
  const { me } = useAdmin();
  const [tab, setTab] = useState<Tab>("site");
  const [notice, setNotice] = useState<Notice>(null);
  if (!can(me.role, "content")) return <PageTitle title="Content" description="Your role doesn't include content editing." />;
  const ok = (text: string) => setNotice({ kind: "ok", text });
  const fail = (error: unknown) => setNotice({ kind: "error", text: problemMessage(error) });

  return (
    <>
      <PageTitle
        title="Content"
        description="Storefront copy. Changes go live as soon as you save. Product photos and category texts are edited in the catalogue."
      />
      <div role="group" aria-label="Content area" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            aria-pressed={tab === t.value}
            onClick={() => {
              setTab(t.value);
              setNotice(null);
            }}
            className={buttonClass({ variant: tab === t.value ? "primary" : "secondary" })}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="sticky top-0 z-10">
        <NoticeBar notice={notice} />
      </div>
      <div className="mt-4 max-w-4xl">
        {tab === "site" && <SiteEditor onOk={ok} onError={fail} />}
        {tab === "home" && <HomeEditor onOk={ok} onError={fail} />}
        {tab === "pages" && <PagesEditor onOk={ok} onError={fail} />}
      </div>
    </>
  );
}

type EditorProps = { onOk: (text: string) => void; onError: (e: unknown) => void };

// ---- header & footer ----

function LinkFields({ link, update, name }: { link: Link; update: (p: Partial<Link>) => void; name: string }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Field label={`${name} label`} required maxLength={60} value={link.label} onChange={(e) => update({ label: e.target.value })} />
      <Field label={`${name} link`} required maxLength={300} value={link.href} onChange={(e) => update({ href: e.target.value })} hint={LINK_HINT} />
    </div>
  );
}

type Text = { text: string };
const wrap = (xs: string[]): Text[] => xs.map((text) => ({ text }));
const unwrap = (xs: Text[]) => xs.map((x) => x.text.trim()).filter(Boolean);

function SiteEditor({ onOk, onError }: EditorProps) {
  const [v, setV] = useState<Site | null>(null);
  const [saved, setSaved] = useState<Saved>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/content/site").then(({ data }) => {
      if (cancelled) return;
      setV(data?.content ?? siteDefaults);
      setSaved(data ? { updatedAt: data.updatedAt, updatedBy: data.updatedBy } : null);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!v) return <p className="text-muted text-sm">Loading…</p>;
  const set = <K extends keyof Site>(k: K, value: Site[K]) => setV((s) => (s ? { ...s, [k]: value } : s));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!v) return;
    setBusy(true);
    const { data, error } = await api.PUT("/admin/content/site", { body: v });
    setBusy(false);
    if (!data) return onError(error);
    setV(data.content);
    setSaved({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
    onOk("Header & footer saved. The storefront is updated.");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Panel title="Announcement bar" description={savedNote(saved)}>
        <ListEditor
          label="Messages"
          items={wrap(v.announcement)}
          onChange={(xs) =>
            set(
              "announcement",
              xs.map((x) => x.text),
            )
          }
          max={6}
          blank={(): Text => ({ text: "" })}
          render={(m, update, i) => (
            <Field label={`Message ${i + 1}`} required maxLength={80} value={m.text} onChange={(e) => update({ text: e.target.value })} />
          )}
        />
      </Panel>
      <Panel title="Navigation">
        <ListEditor
          label="Menu items"
          items={v.primaryNav}
          onChange={(xs) => set("primaryNav", xs)}
          max={8}
          blank={(): Link => ({ label: "", href: "/" })}
          render={(l, update, i) => <LinkFields link={l} update={update} name={`Menu item ${i + 1}`} />}
        />
      </Panel>
      <Panel title="Footer">
        <ListEditor
          label="Columns"
          items={v.footerColumns}
          onChange={(xs) => set("footerColumns", xs)}
          max={4}
          blank={(): Site["footerColumns"][number] => ({ title: "", links: [] })}
          render={(col, update, i) => (
            <>
              <Field label={`Column ${i + 1} title`} required maxLength={40} value={col.title} onChange={(e) => update({ title: e.target.value })} />
              <ListEditor
                label={`Column ${i + 1} links`}
                items={col.links}
                onChange={(links) => update({ links })}
                max={8}
                blank={(): Link => ({ label: "", href: "/" })}
                render={(l, upd, j) => <LinkFields link={l} update={upd} name={`Column ${i + 1} link ${j + 1}`} />}
              />
            </>
          )}
        />
        <ListEditor
          label="Legal links"
          items={v.legalLinks}
          onChange={(xs) => set("legalLinks", xs)}
          max={6}
          blank={(): Link => ({ label: "", href: "/" })}
          render={(l, update, i) => <LinkFields link={l} update={update} name={`Legal link ${i + 1}`} />}
        />
        <ListEditor
          label="Payment badges"
          items={wrap(v.paymentBadges)}
          onChange={(xs) =>
            set(
              "paymentBadges",
              xs.map((x) => x.text),
            )
          }
          max={8}
          blank={(): Text => ({ text: "" })}
          render={(m, update, i) => (
            <Field label={`Badge ${i + 1}`} required maxLength={60} value={m.text} onChange={(e) => update({ text: e.target.value })} />
          )}
        />
        <Field label="Copyright line" required maxLength={200} value={v.copyright} onChange={(e) => set("copyright", e.target.value)} />
      </Panel>
      <div className="bg-canvas/90 sticky bottom-0 flex justify-end py-3 backdrop-blur-[6px]">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : "Save header & footer"}
        </Button>
      </div>
    </form>
  );
}

// ---- homepage ----

const SECTIONS: { key: keyof Home["sections"]; label: string }[] = [
  { key: "collections", label: "Collections" },
  { key: "bestSellers", label: "Best sellers" },
  { key: "rooms", label: "Shop by room" },
  { key: "pairings", label: "Pairings" },
  { key: "craftsmanship", label: "Craftsmanship" },
  { key: "sizeGuide", label: "Size guide banner" },
  { key: "testimonials", label: "Testimonials" },
  { key: "community", label: "Community gallery" },
];

function HomeEditor({ onOk, onError }: EditorProps) {
  const [v, setV] = useState<Home | null>(null);
  const [saved, setSaved] = useState<Saved>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/content/home").then(({ data }) => {
      if (cancelled) return;
      setV(data?.content ?? homeDefaults);
      setSaved(data ? { updatedAt: data.updatedAt, updatedBy: data.updatedBy } : null);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!v) return <p className="text-muted text-sm">Loading…</p>;
  const hero = (patch: Partial<Home["hero"]>) => setV((s) => (s ? { ...s, hero: { ...s.hero, ...patch } } : s));
  const section = (key: keyof Home["sections"], patch: Partial<Schemas["SectionText"]>) =>
    setV((s) => (s ? { ...s, sections: { ...s.sections, [key]: { ...s.sections[key], ...patch } } } : s));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!v) return;
    setBusy(true);
    const { data, error } = await api.PUT("/admin/content/home", { body: { ...v, hero: { ...v.hero, assurances: unwrap(wrap(v.hero.assurances)) } } });
    setBusy(false);
    if (!data) return onError(error);
    setV(data.content);
    setSaved({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
    onOk("Homepage saved. The storefront is updated.");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Panel title="Hero" description={savedNote(saved)}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Badge" maxLength={60} value={v.hero.badge} onChange={(e) => hero({ badge: e.target.value })} />
          <Field label="Headline start" maxLength={120} value={v.hero.titleBefore} onChange={(e) => hero({ titleBefore: e.target.value })} />
          <Field
            label="Headline emphasis"
            maxLength={40}
            value={v.hero.titleEmphasis}
            onChange={(e) => hero({ titleEmphasis: e.target.value })}
            hint="Shown in italic bronze"
          />
          <Field
            label="Headline end"
            className="sm:col-span-3"
            maxLength={120}
            value={v.hero.titleAfter}
            onChange={(e) => hero({ titleAfter: e.target.value })}
          />
          <TextArea label="Hero text" className="sm:col-span-3" maxLength={600} value={v.hero.body} onChange={(e) => hero({ body: e.target.value })} />
        </div>
        <ListEditor
          label="Assurances"
          items={wrap(v.hero.assurances)}
          onChange={(xs) => hero({ assurances: xs.map((x) => x.text) })}
          max={4}
          blank={(): Text => ({ text: "" })}
          render={(m, update, i) => (
            <Field label={`Assurance ${i + 1}`} required maxLength={60} value={m.text} onChange={(e) => update({ text: e.target.value })} />
          )}
        />
      </Panel>
      <Panel title="Section headings" description="The small eyebrow line, heading and intro text of each homepage section. Leave the intro empty to hide it.">
        {SECTIONS.map(({ key, label }) => (
          <fieldset key={key} className="border-line grid gap-2 border p-4 sm:grid-cols-2">
            <legend className="label-caps text-muted px-1">{label}</legend>
            <Field label={`${label} eyebrow`} maxLength={60} value={v.sections[key].eyebrow} onChange={(e) => section(key, { eyebrow: e.target.value })} />
            <Field
              label={`${label} heading`}
              required
              maxLength={160}
              value={v.sections[key].title}
              onChange={(e) => section(key, { title: e.target.value })}
            />
            <TextArea
              label={`${label} intro`}
              className="sm:col-span-2"
              rows={2}
              maxLength={600}
              value={v.sections[key].body}
              onChange={(e) => section(key, { body: e.target.value })}
            />
          </fieldset>
        ))}
      </Panel>
      <Panel title="Testimonials" description="Only publish quotes customers agreed to share.">
        <ListEditor
          label="Quotes"
          items={v.testimonials}
          onChange={(xs) => setV((s) => (s ? { ...s, testimonials: xs } : s))}
          max={6}
          blank={(): Home["testimonials"][number] => ({ quote: "", name: "", meta: "" })}
          render={(t, update, i) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <TextArea
                label={`Quote ${i + 1}`}
                className="sm:col-span-2"
                required
                maxLength={600}
                value={t.quote}
                onChange={(e) => update({ quote: e.target.value })}
              />
              <Field label={`Quote ${i + 1} name`} required maxLength={80} value={t.name} onChange={(e) => update({ name: e.target.value })} />
              <Field
                label={`Quote ${i + 1} details`}
                maxLength={120}
                value={t.meta}
                onChange={(e) => update({ meta: e.target.value })}
                placeholder="e.g. Pune • Verified Collector"
              />
            </div>
          )}
        />
      </Panel>
      <div className="bg-canvas/90 sticky bottom-0 flex justify-end py-3 backdrop-blur-[6px]">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : "Save homepage"}
        </Button>
      </div>
    </form>
  );
}

// ---- pages ----

type PageRow = { slug: string; title: string; published: boolean; saved: boolean };

function PagesEditor({ onOk, onError }: EditorProps) {
  const [rows, setRows] = useState<PageRow[] | null>(null);
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/content/pages").then(({ data }) => {
      if (cancelled) return;
      const saved = new Map((data?.items ?? []).map((p) => [p.slug, p]));
      setRows(
        Object.entries(pendingPages).map(([s, title]) => {
          const p = saved.get(s);
          return { slug: s, title: p?.title ?? title, published: p?.published ?? false, saved: !!p };
        }),
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!rows) return <p className="text-muted text-sm">Loading…</p>;

  if (slug) {
    return (
      <PageForm
        slug={slug}
        defaultTitle={pendingPages[slug]}
        onBack={() => setSlug(null)}
        onError={onError}
        onSaved={(p) => {
          setRows((rs) => rs && rs.map((r) => (r.slug === p.slug ? { ...r, title: p.title, published: p.published, saved: true } : r)));
          onOk(p.published ? `“${p.title}” is published.` : `“${p.title}” saved as a draft.`);
        }}
      />
    );
  }

  return (
    <Panel
      title="Pages"
      description="Pages linked from the navigation and footer. Unpublished pages show a “being prepared” placeholder. Legal text must come from your legal adviser."
    >
      <ul className="divide-line flex flex-col divide-y">
        {rows.map((r) => (
          <li key={r.slug} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span>
              <span className="block font-medium">{r.title}</span>
              <span className="text-2xs text-muted">/{r.slug}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className={`label-caps ${r.published ? "text-success" : "text-muted"}`}>
                {r.published ? "Published" : r.saved ? "Draft" : "Placeholder"}
              </span>
              <button type="button" onClick={() => setSlug(r.slug)} className="text-xs underline underline-offset-4">
                Edit<span className="sr-only"> {r.title}</span>
              </button>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function PageForm({
  slug,
  defaultTitle,
  onBack,
  onSaved,
  onError,
}: {
  slug: string;
  defaultTitle: string;
  onBack: () => void;
  onSaved: (p: Schemas["AdminContentPage"]) => void;
  onError: (e: unknown) => void;
}) {
  const [v, setV] = useState<{ title: string; body: string; published: boolean } | null>(null);
  const [saved, setSaved] = useState<Saved>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/content/pages/{slug}", { params: { path: { slug } } }).then(({ data }) => {
      if (cancelled) return;
      setV(data ? { title: data.title, body: data.body, published: data.published } : { title: defaultTitle, body: "", published: false });
      setSaved(data ? { updatedAt: data.updatedAt, updatedBy: data.updatedBy } : null);
    });
    return () => {
      cancelled = true;
    };
  }, [slug, defaultTitle]);
  if (!v) return <p className="text-muted text-sm">Loading…</p>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!v) return;
    setBusy(true);
    const { data, error } = await api.PUT("/admin/content/pages/{slug}", { params: { path: { slug } }, body: v });
    setBusy(false);
    if (!data) return onError(error);
    setV({ title: data.title, body: data.body, published: data.published });
    setSaved({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
    onSaved(data);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <button type="button" onClick={onBack} className="text-muted w-fit text-xs hover:underline">
        ← All pages
      </button>
      <Panel title={`Edit /${slug}`} description={saved ? savedNote(saved) : "Not saved yet; the storefront shows a placeholder."}>
        <Field label="Page title" required maxLength={160} value={v.title} onChange={(e) => setV((s) => s && { ...s, title: e.target.value })} />
        <TextArea
          label="Page text"
          rows={16}
          maxLength={20000}
          value={v.body}
          onChange={(e) => setV((s) => s && { ...s, body: e.target.value })}
          placeholder={"## Heading\n\nA paragraph of text.\n\n- A bullet point\n- Another one"}
        />
        <p className="text-2xs text-muted">Blank lines separate paragraphs. Start a line with “## ” for a heading and “- ” for a bullet point.</p>
        <Toggle label="Published on the storefront" checked={v.published} onChange={(e) => setV((s) => s && { ...s, published: e.target.checked })} />
      </Panel>
      {v.body.trim() && (
        <Panel title="Preview">
          <div className="flex flex-col gap-3">
            {parseBody(v.body).map((b, i) =>
              b.kind === "heading" ? (
                <h3 key={i} className="font-display text-ink text-base">
                  {b.text}
                </h3>
              ) : b.kind === "list" ? (
                <ul key={i} className="text-body list-disc pl-5 text-sm">
                  {b.items.map((it, j) => (
                    <li key={j}>{it}</li>
                  ))}
                </ul>
              ) : (
                <p key={i} className="text-body text-sm">
                  {b.text}
                </p>
              ),
            )}
          </div>
        </Panel>
      )}
      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : "Save page"}
        </Button>
      </div>
    </form>
  );
}
