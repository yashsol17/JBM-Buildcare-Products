import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the cart page's two-column layout — item rows + summary card. */
export default function CartSkeleton() {
  return (
    <div className="mt-8 grid gap-8 md:grid-cols-3">
      <div className="space-y-4 md:col-span-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card
            key={i}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"
          >
            <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-9 w-24 rounded-xl" />
          </Card>
        ))}
      </div>

      <Card className="h-fit space-y-3 rounded-2xl border border-slate-200 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-2 h-11 w-full rounded-xl" />
      </Card>
    </div>
  );
}
