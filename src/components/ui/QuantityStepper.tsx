"use client";

import Image from "next/image";

type Props = {
  value: number;
  max: number;
  min?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  label: string;
  compact?: boolean;
};

export function QuantityStepper({ value, max, min = 1, onChange, disabled, label, compact }: Props) {
  const btn = `grid place-items-center ${compact ? "size-[2rem]" : "size-[2.75rem]"} hover:bg-stone disabled:opacity-40`;
  return (
    <div className={`inline-flex items-center ${compact ? "bg-transparent" : "border border-line-strong bg-white"}`} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label="Decrease quantity">
        <Image src="/icons/minus.svg" alt="" width={9.33333} height={1.33333} />
      </button>
      <output className={`text-center text-sm ${compact ? "w-6" : "w-10"}`} aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Increase quantity">
        <Image src="/icons/plus.svg" alt="" width={9.33333} height={9.33333} />
      </button>
    </div>
  );
}
