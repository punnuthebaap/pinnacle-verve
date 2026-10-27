import { discountPercent, formatPaise } from "@/lib/format";

type Props = {
  pricePaise: number;
  mrpPaise?: number;
  size?: "md" | "lg";
  showDiscount?: boolean;
};

export function Price({ pricePaise, mrpPaise = 0, size = "md", showDiscount = true }: Props) {
  const off = discountPercent(pricePaise, mrpPaise);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold tracking-[-0.01em] text-ink ${size === "lg" ? "text-h2 leading-9" : "text-xl leading-[1.625rem]"}`}>
        {formatPaise(pricePaise)}
      </span>
      {off > 0 && (
        <>
          <s className="text-xs leading-[1.125rem] text-muted">
            <span className="sr-only">MRP </span>
            {formatPaise(mrpPaise)}
          </s>
          {showDiscount && <span className="label-caps tracking-[0.05em] text-bronze">{off}% off</span>}
        </>
      )}
    </span>
  );
}
