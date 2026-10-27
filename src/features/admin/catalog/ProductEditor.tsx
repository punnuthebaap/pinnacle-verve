"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "../AdminShell";
import { can, useAdmin } from "../session";
import { Field, NoticeBar, Panel, Select, TextArea, Toggle, type Notice } from "../ui";
import { slugify } from "./format";
import { ListEditor } from "./ListEditor";
import { AttributesEditor, RelatedEditor } from "./ProductLinks";
import { VariantsEditor } from "./VariantsEditor";

type Product = Schemas["AdminProduct"];
type Input = Schemas["AdminProductInput"];

const INPUT_KEYS = [
  "slug",
  "categoryId",
  "name",
  "subtitle",
  "series",
  "materialLabel",
  "sizeLabel",
  "description",
  "shippingNote",
  "badges",
  "features",
  "options",
  "specs",
  "care",
  "facts",
  "gstRateBps",
  "rank",
  "isActive",
] as const satisfies readonly (keyof Input)[];

export function toInput(p: Product): Input {
  return Object.fromEntries(INPUT_KEYS.map((k) => [k, p[k]])) as Input;
}

const blankInput = (categoryId: string): Input => ({
  slug: "",
  categoryId,
  name: "",
  subtitle: "",
  series: "",
  materialLabel: "",
  sizeLabel: "",
  description: "",
  shippingNote: "",
  badges: [],
  features: [],
  options: [],
  specs: [],
  care: [],
  facts: [],
  gstRateBps: 1800,
  rank: 100,
  isActive: false,
});

/** Product create (id = undefined) and edit screen. */
export function ProductEditor({ id }: { id?: string }) {
  const { me } = useAdmin();
  const [product, setProduct] = useState<Product | null>(null);
  const [cats, setCats] = useState<Schemas["AdminCategory"][]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [missing, setMissing] = useState(false);

  const reload = useCallback(async () => {
    if (!id) return;
    const { data, response } = await api.GET("/admin/products/{id}", { params: { path: { id } } });
    if (data) setProduct(data);
    if (response.status === 404) setMissing(true);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/categories").then(({ data }) => !cancelled && data && setCats(data.items));
    if (id) {
      api.GET("/admin/products/{id}", { params: { path: { id } } }).then(({ data, response }) => {
        if (cancelled) return;
        if (data) setProduct(data);
        if (response.status === 404) setMissing(true);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!can(me.role, "catalog")) return <PageTitle title="Product" description="Your role doesn't include catalogue management." />;
  if (missing) return <PageTitle title="Product not found" />;
  if ((id && !product) || cats.length === 0) return <p className="text-muted text-sm">Loading…</p>;

  const onSaved = (p: Product, text: string) => {
    setProduct(p);
    setNotice({ kind: "ok", text });
  };
  const onError = (error: unknown) => setNotice({ kind: "error", text: problemMessage(error) });
  const category = cats.find((c) => c.id === product?.categoryId);

  return (
    <>
      <Link href="/admin/catalog" className="text-muted text-xs hover:underline">
        ← Catalogue
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={product ? product.name : "New product"}
          description={product ? `/products/${product.slug}` : "Create the product, then add variants, filters and pairings."}
        />
        {product?.isActive && (
          <a href={`/products/${product.slug}`} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">
            View on storefront ↗
          </a>
        )}
      </div>
      <div className="sticky top-0 z-10">
        <NoticeBar notice={notice} />
      </div>
      <div className="mt-4 flex flex-col gap-6">
        <DetailsForm
          key={product?.id ?? "new"}
          initial={product ? toInput(product) : blankInput(cats[0].id)}
          categories={cats}
          isNew={!product}
          onSubmit={async (input) => {
            if (!product) {
              const { data, error } = await api.POST("/admin/products", { body: input });
              if (error || !data) return onError(error);
              // Update the URL without remounting so the confirmation stays visible (Next syncs with history).
              window.history.replaceState(null, "", `/admin/catalog/products/${data.id}`);
              return onSaved(data, "Product created. Add at least one variant, then make it visible.");
            }
            const { data, error } = await api.PUT("/admin/products/{id}", { params: { path: { id: product.id } }, body: input });
            if (error || !data) return onError(error);
            onSaved(data, "Details saved.");
          }}
        />
        {product && (
          <>
            <VariantsEditor product={product} onSaved={onSaved} onError={onError} />
            <AttributesEditor product={product} facets={category?.facets ?? []} onSaved={onSaved} onError={onError} />
            <RelatedEditor product={product} onSaved={onSaved} onError={onError} />
            <Panel title="Images" description="Upload and ordering arrive in the next release (A2b). Current images:">
              <ul className="flex flex-wrap gap-3">
                {product.images.map((img) => (
                  <li key={img.id} className="rounded-card bg-sand relative size-24 overflow-hidden">
                    <Image src={img.url} alt={img.alt} fill sizes="96px" className="object-cover" />
                  </li>
                ))}
              </ul>
            </Panel>
            <button type="button" onClick={reload} className="text-muted w-fit text-xs underline">
              Reload from server
            </button>
          </>
        )}
      </div>
    </>
  );
}

function DetailsForm({
  initial,
  categories,
  isNew,
  onSubmit,
}: {
  initial: Input;
  categories: Schemas["AdminCategory"][];
  isNew: boolean;
  onSubmit: (i: Input) => Promise<void>;
}) {
  const [v, setV] = useState<Input>(initial);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Input>(k: K, value: Input[K]) => setV((s) => ({ ...s, [k]: value }));

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSubmit(v);
        setBusy(false);
      }}
      className="flex flex-col gap-6"
    >
      <Panel title="Details">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Name"
            required
            minLength={2}
            maxLength={160}
            value={v.name}
            onChange={(e) => setV((s) => ({ ...s, name: e.target.value, slug: isNew && !s.slug ? slugify(e.target.value) : s.slug }))}
          />
          <Field
            label="URL slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            value={v.slug}
            onChange={(e) => set("slug", e.target.value)}
            hint={`/products/${v.slug || "…"}`}
          />
          <Select label="Category" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Field label="Series / eyebrow" value={v.series} onChange={(e) => set("series", e.target.value)} />
          <Field
            label="Material label"
            value={v.materialLabel}
            onChange={(e) => set("materialLabel", e.target.value)}
            hint="Shown in gold above the name on cards"
          />
          <Field label="Size label" value={v.sizeLabel} onChange={(e) => set("sizeLabel", e.target.value)} />
          <Field
            label="Subtitle"
            className="sm:col-span-2"
            maxLength={200}
            value={v.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
            hint="Short feature line, e.g. “Dual French Cleats • 5mm Ultra-HD”"
          />
          <TextArea
            label="Description"
            className="sm:col-span-2"
            rows={4}
            maxLength={4000}
            value={v.description}
            onChange={(e) => set("description", e.target.value)}
          />
          <Field label="Shipping note" value={v.shippingNote} onChange={(e) => set("shippingNote", e.target.value)} />
          <Field
            label="GST rate (%)"
            type="number"
            min={0}
            max={28}
            step={0.01}
            value={v.gstRateBps / 100}
            onChange={(e) => set("gstRateBps", Math.round(Number(e.target.value) * 100))}
            hint="Prices are GST-inclusive"
          />
          <Field
            label="Featured rank"
            type="number"
            min={0}
            value={v.rank}
            onChange={(e) => set("rank", Number(e.target.value))}
            hint="Lower appears first in “Featured” sort"
          />
          <Toggle label="Visible on the storefront" checked={v.isActive} onChange={(e) => set("isActive", e.target.checked)} />
        </div>
      </Panel>

      <Panel title="Options" description="Choices the shopper makes (e.g. Dimension, Finish). Each variant picks one value per option.">
        <ListEditor
          label="Options"
          items={v.options}
          onChange={(o) => set("options", o)}
          max={4}
          blank={(): Schemas["ProductOption"] => ({ code: "", name: "", kind: "chip", values: [] })}
          render={(o, update) => (
            <>
              <div className="grid gap-2 sm:grid-cols-3">
                <Field label="Name" value={o.name} onChange={(e) => update({ name: e.target.value, code: o.code || slugify(e.target.value) })} />
                <Field label="Code" value={o.code} onChange={(e) => update({ code: e.target.value })} />
                <Select label="Display" value={o.kind} onChange={(e) => update({ kind: e.target.value as "chip" | "swatch" })}>
                  <option value="chip">Chips</option>
                  <option value="swatch">Colour swatches</option>
                </Select>
              </div>
              <ListEditor
                label="Values"
                items={o.values}
                onChange={(values) => update({ values })}
                max={20}
                blank={(): Schemas["ProductOptionValue"] => ({ code: "", label: "" })}
                render={(val, upd) => (
                  <div className="grid gap-2 sm:grid-cols-4">
                    <Field label="Label" value={val.label} onChange={(e) => upd({ label: e.target.value, code: val.code || slugify(e.target.value) })} />
                    <Field label="Code" value={val.code} onChange={(e) => upd({ code: e.target.value })} />
                    <Field
                      label="Detail"
                      value={val.detail ?? ""}
                      onChange={(e) => upd({ detail: e.target.value || undefined })}
                      placeholder='e.g. 36" x 24"'
                    />
                    {o.kind === "swatch" && (
                      <Field
                        label="Swatch"
                        type="color"
                        value={val.swatchHex ?? "#C4A57B"}
                        onChange={(e) => upd({ swatchHex: e.target.value.toUpperCase() })}
                      />
                    )}
                  </div>
                )}
              />
            </>
          )}
        />
      </Panel>

      <Panel title="Content" description="Badges on images, “Why we love it”, spec sheet, care cards and facts.">
        <ListEditor
          label="Badges"
          items={v.badges}
          onChange={(b) => set("badges", b)}
          max={4}
          blank={(): Schemas["Badge"] => ({ label: "", tone: "dark" })}
          render={(b, update) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Text" value={b.label} onChange={(e) => update({ label: e.target.value })} />
              <Select label="Style" value={b.tone} onChange={(e) => update({ tone: e.target.value as typeof b.tone })}>
                <option value="dark">Dark</option>
                <option value="gold">Gold</option>
                <option value="light">Light</option>
              </Select>
            </div>
          )}
        />
        <ListEditor
          label="Features"
          items={v.features}
          onChange={(f) => set("features", f)}
          max={8}
          blank={() => ({ title: "", body: "" })}
          render={(f, update) => (
            <>
              <Field label="Title" value={f.title} onChange={(e) => update({ title: e.target.value })} />
              <TextArea label="Text" value={f.body} onChange={(e) => update({ body: e.target.value })} />
            </>
          )}
        />
        <ListEditor
          label="Spec sections"
          items={v.specs}
          onChange={(sp) => set("specs", sp)}
          max={12}
          blank={() => ({ title: "", body: "", bullets: [] })}
          render={(sp, update) => (
            <>
              <Field label="Title" value={sp.title} onChange={(e) => update({ title: e.target.value })} />
              <TextArea label="Text" value={sp.body} onChange={(e) => update({ body: e.target.value })} />
              <TextArea
                label="Bullets (one per line)"
                value={sp.bullets.join("\n")}
                onChange={(e) => update({ bullets: e.target.value.split("\n").filter((l) => l.trim()) })}
              />
            </>
          )}
        />
        <ListEditor
          label="Care cards"
          items={v.care}
          onChange={(c) => set("care", c)}
          max={12}
          blank={() => ({ eyebrow: "", title: "", body: "" })}
          render={(c, update) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Eyebrow" value={c.eyebrow} onChange={(e) => update({ eyebrow: e.target.value })} />
              <Field label="Title" value={c.title} onChange={(e) => update({ title: e.target.value })} />
              <TextArea label="Text" className="sm:col-span-2" value={c.body} onChange={(e) => update({ body: e.target.value })} />
            </div>
          )}
        />
        <ListEditor
          label="Facts"
          items={v.facts}
          onChange={(fa) => set("facts", fa)}
          max={12}
          blank={() => ({ label: "", value: "" })}
          render={(fa, update) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Label" value={fa.label} onChange={(e) => update({ label: e.target.value })} placeholder="e.g. Net Weight" />
              <Field label="Value" value={fa.value} onChange={(e) => update({ value: e.target.value })} placeholder="e.g. 8.4 kg" />
            </div>
          )}
        />
      </Panel>

      <div className="bg-canvas/90 sticky bottom-0 flex justify-end py-3 backdrop-blur-[6px]">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : isNew ? "Create product" : "Save details, options & content"}
        </Button>
      </div>
    </form>
  );
}
