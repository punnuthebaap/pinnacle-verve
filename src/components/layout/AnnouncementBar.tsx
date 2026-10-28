import { getSiteContent } from "@/features/site/content";

export async function AnnouncementBar() {
  const { announcement } = await getSiteContent();
  if (announcement.length === 0) return null;
  return (
    <div className="bg-night text-mist">
      <div className="page-frame flex h-9 items-center justify-between gap-4">
        <ul className="label-caps flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap">
          {announcement.map((m, i) => (
            <li key={m} className={`flex items-center gap-2 ${i > 0 ? "max-md:hidden" : ""}`}>
              {i > 0 && (
                <span className="opacity-40" aria-hidden>
                  •
                </span>
              )}
              {m}
            </li>
          ))}
        </ul>
        {/* AR viewer is out of scope (decision D18); the link is kept hidden until it exists. */}
      </div>
    </div>
  );
}
