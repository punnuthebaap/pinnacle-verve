import Image from "next/image";

export function Rating({ avg, count }: { avg: number; count: number }) {
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${avg.toFixed(1)} out of 5 from ${count} reviews`}>
      <Image src="/icons/star.svg" alt="" width={11.6667} height={11.0833} />
      <span className="text-xs leading-[1.125rem] font-medium text-ink">{avg.toFixed(1)}</span>
      <span className="text-2xs leading-[1.125rem] text-muted">({count})</span>
    </span>
  );
}
