export function SectionHeading({ id, eyebrow, title, align = "center" }: { id: string; eyebrow: string; title: string; align?: "center" | "left" }) {
  return (
    <div className={`flex flex-col gap-1 ${align === "center" ? "items-center text-center" : ""}`}>
      <p className="label-caps text-gold">{eyebrow}</p>
      <h2 id={id} className="font-display text-h1 text-ink">
        {title}
      </h2>
    </div>
  );
}
