import Image from "next/image";

/** Five-star row (rounded to whole stars). Decorative: pair with a text rating for screen readers. */
export function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <Image key={i} src="/icons/star.svg" alt="" width={11.6667} height={11.0833} className={i < full ? "" : "opacity-25 grayscale"} />
      ))}
    </span>
  );
}
