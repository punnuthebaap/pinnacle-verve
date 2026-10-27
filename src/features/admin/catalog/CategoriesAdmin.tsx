"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "../AdminShell";
import { can, useAdmin } from "../session";
import { Field, NoticeBar, Panel, Select, TextArea, Toggle, type Notice } from "../ui";
import { slugify } from "./format";
import { ListEditor } from "./ListEditor";

type Category = Schemas["AdminCategory"];
type Input = Schemas["AdminCategoryInput"];
type Facet = Schemas["FacetDefinition"];

const blankCategory = (): Input => ({ slug: "", name: "", eyebrow: "", description: "", position: 0, isActive: true });

export function CategoriesAdmin() {
  const { me } = useAdmin();
  const [cats, setCats] = useState<Category[]>([]);
  const [notice, setNotice] = useState<Notice>(null);

  const load = useCallback(async () => {
    const { data } = await api.GET("/admin/categories");
    if (data) setCats(data.items);
  }, []);
  useEffect(() => {
    api.GET("/admin/categories").then(({ data }) => data && setCats(data.items));
  }, []);

  if (!can(me.role, "catalog")) return <PageTitle title="Categories" description="Your role doesn't include catalogue management." />;

  return (
    <>
      <Link href="/admin/catalog" className="text-muted text-xs hover:underline">
        ← Catalogue
      </Link>
      <PageTitle
        title="Categories & filters"
        description="Each category's listing page shows its filters in this order. Product filter values are set on each product."
      />
      <NoticeBar notice={notice} />
      <div className="mt-4 flex flex-col gap-6">
        {cats.map((c) => (
          <CategoryEditor key={c.id} category={c} onSaved={load} onNotice={setNotice} />
        ))}
        <NewCategory onSaved={load} onNotice={setNotice} />
      </div>
    </>
  );
}

function CategoryFields({ value, onChange }: { value: Input; onChange: (v: Input) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field
        label="Name"
        required
        minLength={2}
        value={value.name}
        onChange={(e) => onChange({ ...value, name: e.target.value, slug: value.slug || slugify(e.target.value) })}
      />
      <Field
        label="URL slug"
        required
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        value={value.slug}
        onChange={(e) => onChange({ ...value, slug: e.target.value })}
        hint={`/collections/${value.slug || "…"}`}
      />
      <Field label="Eyebrow" value={value.eyebrow} onChange={(e) => onChange({ ...value, eyebrow: e.target.value })} />
      <Field label="Position" type="number" min={0} value={value.position} onChange={(e) => onChange({ ...value, position: Number(e.target.value) })} />
      <TextArea
        label="Description"
        className="sm:col-span-2"
        maxLength={1000}
        value={value.description}
        onChange={(e) => onChange({ ...value, description: e.target.value })}
      />
      <Toggle label="Visible on the storefront" checked={value.isActive} onChange={(e) => onChange({ ...value, isActive: e.target.checked })} />
    </div>
  );
}

function CategoryEditor({ category, onSaved, onNotice }: { category: Category; onSaved: () => Promise<void>; onNotice: (n: Notice) => void }) {
  const [value, setValue] = useState<Input>({
    slug: category.slug,
    name: category.name,
    eyebrow: category.eyebrow,
    description: category.description,
    position: category.position,
    isActive: category.isActive,
  });
  const [facets, setFacets] = useState<Facet[]>(category.facets);

  async function saveDetails() {
    const { error } = await api.PUT("/admin/categories/{id}", { params: { path: { id: category.id } }, body: value });
    onNotice(error ? { kind: "error", text: problemMessage(error) } : { kind: "ok", text: `${value.name} saved.` });
    if (!error) await onSaved();
  }
  async function saveFacets() {
    const { error } = await api.PUT("/admin/categories/{id}/facets", { params: { path: { id: category.id } }, body: { facets } });
    onNotice(error ? { kind: "error", text: problemMessage(error) } : { kind: "ok", text: `Filters for ${value.name} saved.` });
    if (!error) await onSaved();
  }

  return (
    <Panel title={category.name} description={`${category.productCount} products`}>
      <CategoryFields value={value} onChange={setValue} />
      <Button onClick={saveDetails} className="w-fit">
        Save category
      </Button>
      <hr className="border-line" />
      <ListEditor
        label="Filters"
        items={facets}
        onChange={setFacets}
        max={12}
        blank={(): Facet => ({ key: "", label: "", kind: "multi" })}
        render={(f, update) => (
          <div className="grid gap-2 sm:grid-cols-3">
            <Field label="Label" value={f.label} onChange={(e) => update({ label: e.target.value, key: f.key || slugify(e.target.value) })} />
            <Field label="Key" value={f.key} pattern="[a-z0-9-]{1,40}" onChange={(e) => update({ key: e.target.value })} />
            <Select label="Type" value={f.kind} onChange={(e) => update({ kind: e.target.value as Facet["kind"] })}>
              <option value="multi">Checkboxes (many)</option>
              <option value="single">Radio (one)</option>
              <option value="swatch">Colour swatches</option>
            </Select>
          </div>
        )}
      />
      <Button variant="secondary" onClick={saveFacets} className="w-fit">
        Save filters
      </Button>
    </Panel>
  );
}

function NewCategory({ onSaved, onNotice }: { onSaved: () => Promise<void>; onNotice: (n: Notice) => void }) {
  const [value, setValue] = useState<Input>(blankCategory);
  async function create() {
    const { error } = await api.POST("/admin/categories", { body: value });
    onNotice(error ? { kind: "error", text: problemMessage(error) } : { kind: "ok", text: `${value.name} created. Add its filters below.` });
    if (!error) {
      setValue(blankCategory());
      await onSaved();
    }
  }
  return (
    <Panel title="New category">
      <CategoryFields value={value} onChange={setValue} />
      <Button onClick={create} className="w-fit" disabled={!value.name || !value.slug}>
        Create category
      </Button>
    </Panel>
  );
}
