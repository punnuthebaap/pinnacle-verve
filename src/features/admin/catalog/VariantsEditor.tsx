"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, type Schemas } from "@/lib/api/client";
import { Panel, SmallButton } from "../ui";
import { paiseToRupees, rupeesToPaise } from "./format";
import { comboKey, combinations, suggestSku } from "./variants";

type Product = Schemas["AdminProduct"];
type Row = { id?: string; sku: string; options: Record<string, string>; price: string; mrp: string; stock: string; isActive: boolean };

const toRow = (v: Schemas["AdminVariant"]): Row => ({
  id: v.id,
  sku: v.sku,
  options: v.options,
  price: paiseToRupees(v.pricePaise),
  mrp: paiseToRupees(v.mrpPaise),
  stock: String(v.stock),
  isActive: v.isActive,
});

export function VariantsEditor({ product, onSaved, onError }: { product: Product; onSaved: (p: Product, t: string) => void; onError: (e: unknown) => void }) {
  const [rows, setRows] = useState<Row[]>(() => product.variants.map(toRow));
  const [problem, setProblem] = useState<string | null>(null);
  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const first = rows[0];

  function addMissingCombinations() {
    const have = new Set(rows.filter((r) => r.isActive).map((r) => comboKey(r.options)));
    const added = combinations(product.options)
      .filter((c) => !have.has(comboKey(c)))
      .map((c) => ({
        sku: suggestSku(product.name, product.options, c),
        options: c,
        price: first?.price ?? "",
        mrp: first?.mrp ?? "",
        stock: "0",
        isActive: true,
      }));
    setRows((rs) => [...rs, ...added]);
  }

  async function save() {
    setProblem(null);
    const variants: Schemas["AdminVariantInput"][] = [];
    for (const r of rows) {
      const pricePaise = rupeesToPaise(r.price);
      const mrpPaise = rupeesToPaise(r.mrp);
      const stock = Number(r.stock);
      if (pricePaise === null || mrpPaise === null) return setProblem(`Variant ${r.sku || "(no SKU)"}: enter prices like 12999 or 12999.50.`);
      if (!Number.isInteger(stock) || stock < 0) return setProblem(`Variant ${r.sku}: stock must be a whole number.`);
      variants.push({ ...(r.id ? { id: r.id } : {}), sku: r.sku.trim().toUpperCase(), options: r.options, pricePaise, mrpPaise, stock, isActive: r.isActive });
    }
    const { data, error } = await api.PUT("/admin/products/{id}/variants", { params: { path: { id: product.id } }, body: { variants } });
    if (error || !data) return onError(error);
    setRows(data.variants.map(toRow));
    onSaved(data, "Variants saved.");
  }

  return (
    <Panel
      title="Variants"
      description="Each sellable configuration with its SKU, price (₹, GST-inclusive), MRP and stock. Removing a saved variant hides it; past orders keep their record."
      actions={product.options.length > 0 ? <SmallButton onClick={addMissingCombinations}>+ Add missing combinations</SmallButton> : undefined}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="label-caps text-muted">
            <tr>
              <th scope="col" className="p-2">
                SKU
              </th>
              {product.options.map((o) => (
                <th key={o.code} scope="col" className="p-2">
                  {o.name}
                </th>
              ))}
              <th scope="col" className="p-2">
                Price ₹
              </th>
              <th scope="col" className="p-2">
                MRP ₹
              </th>
              <th scope="col" className="p-2">
                Stock
              </th>
              <th scope="col" className="p-2">
                Live
              </th>
              <th scope="col" className="p-2">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {rows.map((r, i) => (
              <tr key={r.id ?? `new-${i}`} className={r.isActive ? "" : "opacity-50"}>
                <td className="p-2">
                  <input
                    aria-label={`SKU ${i + 1}`}
                    value={r.sku}
                    onChange={(e) => update(i, { sku: e.target.value.toUpperCase() })}
                    className="bg-sand min-h-[2.25rem] w-40 px-2 font-mono text-xs"
                  />
                </td>
                {product.options.map((o) => (
                  <td key={o.code} className="p-2">
                    <select
                      aria-label={`${o.name} for variant ${i + 1}`}
                      value={r.options[o.code] ?? ""}
                      onChange={(e) => update(i, { options: { ...r.options, [o.code]: e.target.value } })}
                      className="bg-sand min-h-[2.25rem] px-2 text-xs"
                    >
                      <option value="" disabled>
                        Choose…
                      </option>
                      {o.values.map((v) => (
                        <option key={v.code} value={v.code}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
                <td className="p-2">
                  <input
                    aria-label={`Price for variant ${i + 1}`}
                    inputMode="decimal"
                    value={r.price}
                    onChange={(e) => update(i, { price: e.target.value })}
                    className="bg-sand min-h-[2.25rem] w-24 px-2 text-xs"
                  />
                </td>
                <td className="p-2">
                  <input
                    aria-label={`MRP for variant ${i + 1}`}
                    inputMode="decimal"
                    value={r.mrp}
                    onChange={(e) => update(i, { mrp: e.target.value })}
                    className="bg-sand min-h-[2.25rem] w-24 px-2 text-xs"
                  />
                </td>
                <td className="p-2">
                  <input
                    aria-label={`Stock for variant ${i + 1}`}
                    inputMode="numeric"
                    value={r.stock}
                    onChange={(e) => update(i, { stock: e.target.value })}
                    className="bg-sand min-h-[2.25rem] w-16 px-2 text-xs"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="checkbox"
                    aria-label={`Variant ${i + 1} live`}
                    checked={r.isActive}
                    onChange={(e) => update(i, { isActive: e.target.checked })}
                    className="accent-ink size-4"
                  />
                </td>
                <td className="p-2">
                  <SmallButton onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} aria-label={`Remove variant ${i + 1}`}>
                    ✕
                  </SmallButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SmallButton
          onClick={() => setRows((rs) => [...rs, { sku: "", options: {}, price: first?.price ?? "", mrp: first?.mrp ?? "", stock: "0", isActive: true }])}
        >
          + Add variant
        </SmallButton>
        <Button onClick={save} className="ml-auto">
          Save variants
        </Button>
      </div>
      {problem && (
        <p role="alert" className="text-danger text-sm">
          {problem}
        </p>
      )}
    </Panel>
  );
}
