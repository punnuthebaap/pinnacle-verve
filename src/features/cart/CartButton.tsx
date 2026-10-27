"use client";

import Image from "next/image";
import { useCart } from "./CartProvider";

export function CartButton() {
  const { cart, open } = useCart();
  const count = cart?.itemCount ?? 0;
  return (
    <button
      type="button"
      onClick={open}
      aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative grid size-[2.75rem] place-items-center hover:opacity-70"
    >
      <Image src="/icons/bag.svg" alt="" width={13.3333} height={16.6667} />
      {count > 0 && (
        <span className="absolute top-1.5 right-1 grid size-4 place-items-center rounded-full bg-ink text-4xs font-bold text-canvas">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </button>
  );
}
