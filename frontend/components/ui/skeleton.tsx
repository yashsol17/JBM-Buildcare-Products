import { cn } from "@/lib/utils";

/**
 * A shimmering placeholder block, sized/shaped via className to mimic the
 * real content it stands in for. Shown while data is loading — especially
 * valuable on a slow connection, where a blank page or a lone "Loading..."
 * string reads as broken, but a layout-shaped placeholder reads as "working
 * on it" and avoids the layout jump when real content arrives.
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-slate-200", className)}
      {...props}
    />
  );
}
