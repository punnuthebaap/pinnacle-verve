"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, type Schemas } from "@/lib/api/client";
import { Field, Panel, Select, SmallButton } from "../ui";
import { slugify } from "./format";
import { ListEditor } from "./ListEditor";

type Product = Schemas["AdminProduct"];
type Props = { product: Product; onSaved: (p: Product, t: string) => void; onError: (e: unknown) => void };

/** Filter values (attributes) — limited to the filters defined on the product's category. */
export function AttributesEditor({ product, facets, onSaved, onError }: Props & { facets: Schemas["FacetDefinition"][] }) {
  const [rows, setRows] = useState<Schemas["AdminAttribute"][]>(product.attributes);
  if (facets.length === 0) {
    return (
      <Panel title="Filter values" description="This product's category has no filters yet. Add them under Categories & filters.">
        <span />
      </Panel>
    );
  }
  async function save() {
    const { data, error } = await api.PUT("/admin/products/{id}/attributes", { params: { path: { id: product.id } }, body: { attributes: rows } });
    if (error || !data) return onError(error);
    setRows(data.attributes);
    onSaved(data, "Filter values saved.");
  }
  return (
    <Panel title="Filter values" description="How this product appears in its category's filters (e.g. Shape → Organic & Freeform).">
      <ListEditor
        label="Filter values"
        items={rows}
        onChange={setRows}
        max={60}
        blank={(): Schemas["AdminAttribute"] => ({ key: facets[0].key, value: "", label: "" })}
        render={(a, update) => {
          const kind = facets.find((f) => f.key === a.key)?.kind;
          return (
            <div className="grid gap-2 sm:grid-cols-4">
              <Select label="Filter" value={a.key} onChange={(e) => update({ key: e.target.value })}>
                {facets.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </Select>
              <Field label="Label" value={a.label} onChange={(e) => update({ label: e.target.value, value: a.value || slugify(e.target.value) })} />
              <Field label="Value code" value={a.value} onChange={(e) => update({ value: e.target.value })} />
              {kind === "swatch" && (
                <Field label="Swatch" type="color" value={a.swatchHex || "#C4A57B"} onChange={(e) => update({ swatchHex: e.target.value.toUpperCase() })} />
              )}
            </div>
          );
        }}
      />
      <Button variant="secondary" onClick={save} className="w-fit">
        Save filter values
      </Button>
    </Panel>
  );
}

/** "Pairs well with" — ordered list of other products, searchable by name, slug or SKU. */
export function RelatedEditor({ product, onSaved, onError }: Props) {
  const [related, setRelated] = useState(product.related);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Schemas["AdminProductSummary"][]>([]);

  async function search() {
    const { data } = await api.GET("/admin/products", { params: { query: { q } } });
    setResults((data?.items ?? []).filter((p) => p.id !== product.id && !related.some((r) => r.id === p.id)));
  }
  async function save() {
    const { data, error } = await api.PUT("/admin/products/{id}/related", {
      params: { path: { id: product.id } },
      body: { productIds: related.map((r) => r.id) },
    });
    if (error || !data) return onError(error);
    setRelated(data.related);
    onSaved(data, "Pairings saved.");
  }

  return (
    <Panel title="Pairs well with" description="Shown on the product page in this order (up to 12).">
      <ol className="flex flex-col gap-2">
        {related.map((r, i) => (
          <li key={r.id} className="rounded-card border-line flex items-center gap-2 border p-2 text-sm">
            <span className="flex-1">{r.name}</span>
            <SmallButton
              disabled={i === 0}
              onClick={() => setRelated((rs) => rs.map((x, j) => (j === i - 1 ? rs[i] : j === i ? rs[i - 1] : x)))}
              aria-label={`Move ${r.name} up`}
            >
              ↑
            </SmallButton>
            <SmallButton onClick={() => setRelated((rs) => rs.filter((x) => x.id !== r.id))} aria-label={`Remove ${r.name}`}>
              Remove
            </SmallButton>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-end gap-2">
        <Field
          label="Find a product"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void search())}
          className="min-w-60 flex-1"
        />
        <SmallButton onClick={search}>Search</SmallButton>
      </div>
      {results.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Search results">
          {results.map((p) => (
            <li key={p.id}>
              <SmallButton
                disabled={related.length >= 12}
                onClick={() => {
                  setRelated((rs) => [...rs, { id: p.id, name: p.name, slug: p.slug }]);
                  setResults((rs) => rs.filter((x) => x.id !== p.id));
                }}
              >
                + {p.name}
              </SmallButton>
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" onClick={save} className="w-fit">
        Save pairings
      </Button>
    </Panel>
  );
}
