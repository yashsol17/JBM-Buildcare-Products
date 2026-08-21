import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors ProductCard's layout exactly, so the grid doesn't jump when real cards arrive. */
export default function ProductCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden rounded-2xl border border-slate-200 p-0">
      <div className="aspect-square w-full">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-20" />
      </div>
    </Card>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
