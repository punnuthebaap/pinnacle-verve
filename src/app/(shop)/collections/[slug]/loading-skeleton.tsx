export function ListingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading designs">
      <div className="bg-sand py-10">
        <div className="page-frame flex flex-col gap-4">
          <div className="h-4 w-48 animate-pulse bg-stone" />
          <div className="h-12 w-2/3 animate-pulse bg-stone" />
          <div className="h-5 w-1/2 animate-pulse bg-stone" />
        </div>
      </div>
      <div className="page-frame grid gap-8 py-12 lg:grid-cols-[calc(var(--spacing)*60)_1fr]">
        <div className="h-96 animate-pulse bg-sand max-lg:hidden" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="aspect-[4/6] animate-pulse bg-sand" />
          ))}
        </div>
      </div>
    </div>
  );
}
