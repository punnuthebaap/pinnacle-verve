"use client";

import type { ReactNode } from "react";
import { SmallButton } from "../ui";

/**
 * Repeatable rows (badges, features, spec sections, care cards, facts…). Order matters on the storefront,
 * so rows can be moved up/down. `render` gets the row and an updater for it.
 */
export function ListEditor<T>({
  label,
  items,
  onChange,
  blank,
  max,
  render,
}: {
  label: string;
  items: T[];
  onChange: (next: T[]) => void;
  blank: () => T;
  max: number;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  const set = (i: number, patch: Partial<T>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="label-caps text-ink mb-2">
        {label}{" "}
        <span className="text-muted">
          ({items.length}/{max})
        </span>
      </legend>
      {items.map((item, i) => (
        <div key={i} className="rounded-card border-line flex flex-col gap-2 border p-3">
          {render(item, (patch) => set(i, patch), i)}
          <div className="flex gap-2">
            <SmallButton onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${label} ${i + 1} up`}>
              ↑
            </SmallButton>
            <SmallButton onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${label} ${i + 1} down`}>
              ↓
            </SmallButton>
            <SmallButton onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${label} ${i + 1}`}>
              Remove
            </SmallButton>
          </div>
        </div>
      ))}
      <SmallButton onClick={() => onChange([...items, blank()])} disabled={items.length >= max} className="w-fit">
        + Add {label.toLowerCase().replace(/s$/, "")}
      </SmallButton>
    </fieldset>
  );
}
