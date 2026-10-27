"use client";

import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import type { ProductDetail } from "@/lib/api/client";

export function ProductGallery({ images, badges, name }: Pick<ProductDetail, "images" | "badges" | "name">) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-sand">
        {current?.url && <Image src={current.url} alt={current.alt} fill priority sizes="(min-width: 1024px) 580px, 100vw" className="object-cover" />}
        <div className="absolute top-4 left-4 flex flex-col items-start gap-1.5">
          {badges.map((b) => (
            <Badge key={b.label} {...b} />
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}: ${img.alt}`}
                aria-pressed={i === active}
                className={`relative block aspect-square w-full overflow-hidden rounded-card bg-sand ${i === active ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100"}`}
              >
                <Image src={img.url} alt="" fill sizes="110px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
