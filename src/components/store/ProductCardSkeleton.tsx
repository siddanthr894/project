export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-cream-border bg-white shadow-boutique">
      <div className="aspect-[4/5] w-full animate-pulse bg-cream-warm" />
      <div className="space-y-3 p-5">
        <div className="flex justify-between">
          <div className="h-3 w-16 animate-pulse rounded bg-cream-warm" />
          <div className="h-4 w-24 animate-pulse rounded-full bg-cream-warm" />
        </div>
        <div className="h-5 w-4/5 animate-pulse rounded bg-cream-warm" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-cream-warm" />
        <div className="pt-2">
          <div className="h-9 w-full animate-pulse rounded-full bg-cream-warm" />
        </div>
      </div>
    </div>
  );
}
