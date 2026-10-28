import type { Order } from "@/lib/api/client";

// Stages from the Figma "Order Confirmed & Atelier Dispatch" frame. Dates/ETAs need the logistics
// source (ROADMAP B5), so only progress is shown.
const STAGES = [
  { label: "Order Authenticated", body: "Payment verified. Atelier work slip issued." },
  { label: "Artisan Inspection & Timber Crating", body: "Zero-deflection pinewood crating and shock-sensor mounting." },
  { label: "Dedicated Air Freight", body: "Air-cushioned transit hub routing with pan-India temperature control." },
  { label: "Laser Mounting & Care Handover", body: "White-glove uncrating, cleat anchoring, and optical microfiber buffing." },
] as const;

/** Index of the stage currently in progress; STAGES.length means everything is complete. */
export function activeStage(fulfilment: Order["fulfilmentStatus"]): number {
  switch (fulfilment) {
    case "unfulfilled":
    case "preparing":
      return 1;
    case "in_transit":
      return 2;
    case "delivered":
      return 3;
    case "installed":
      return STAGES.length;
  }
}

export function OrderTimeline({ fulfilment, tracking }: { fulfilment: Order["fulfilmentStatus"]; tracking?: Order["tracking"] }) {
  const active = activeStage(fulfilment);
  return (
    <section className="rounded-card bg-sand p-8" aria-labelledby="timeline-title">
      <p className="label-caps text-gold">White-glove in-transit protocol</p>
      <h2 id="timeline-title" className="font-display text-h2 text-ink">
        Your commission&apos;s journey
      </h2>
      {tracking && (
        <p className="text-body mt-2 text-sm">
          Shipped with <strong className="text-ink">{tracking.carrier || "our logistics partner"}</strong>
          {tracking.number && (
            <>
              {" "}
              · Tracking number <strong className="text-ink">{tracking.number}</strong>
            </>
          )}
        </p>
      )}
      <ol className="mt-6 grid gap-3 md:grid-cols-4">
        {STAGES.map((s, i) => {
          const state = i < active ? "done" : i === active ? "active" : "upcoming";
          return (
            <li
              key={s.label}
              aria-current={state === "active" ? "step" : undefined}
              className={`rounded-card flex flex-col gap-2 p-5 ${state === "upcoming" ? "text-muted bg-white/50" : "shadow-chip bg-white"}`}
            >
              <span className="flex items-center justify-between">
                <span
                  aria-hidden
                  className={`text-2xs grid size-7 place-items-center rounded-full font-semibold ${state === "done" ? "bg-ink text-canvas" : state === "active" ? "bg-champagne text-bronze" : "bg-stone text-muted"}`}
                >
                  {state === "done" ? "✓" : `0${i + 1}`}
                </span>
                <span className={`label-caps ${state === "active" ? "text-bronze" : "text-muted"}`}>
                  {state === "done" ? "Complete" : state === "active" ? "Active phase" : "Upcoming"}
                </span>
              </span>
              <span className={`text-base font-medium ${state === "upcoming" ? "text-muted" : "text-ink"}`}>{s.label}</span>
              <span className="text-muted text-xs">{s.body}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
