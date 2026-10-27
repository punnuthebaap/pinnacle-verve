import type { Schemas } from "@/lib/api/client";

const tones: Record<Schemas["Badge"]["tone"], string> = {
  dark: "bg-ink text-canvas label-caps tracking-[0.05em]",
  gold: "bg-champagne text-ink label-caps tracking-[0.05em]",
  light: "bg-white/90 text-ink text-xs font-medium tracking-[0.04em] shadow-chip backdrop-blur-[2px]",
};

export function Badge({ label, tone }: Schemas["Badge"]) {
  return <span className={`inline-block px-2 py-0.5 leading-4 ${tones[tone]}`}>{label}</span>;
}
