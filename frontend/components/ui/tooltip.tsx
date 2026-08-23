"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}

/**
 * Wraps a single focusable child (usually an icon-only button) with a small
 * hover/focus label. Each instance owns its own Root rather than sharing a
 * page-level Provider — simpler, and the slight delay-grouping loss doesn't
 * matter at this app's tooltip density.
 */
export default function Tooltip({ content, children, side = "top" }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children as React.ReactElement} />
      <TooltipPrimitive.Portal>
        {/* Portals to <body>, so without an explicit z-index the popup sits at
            `auto` in the root stacking context and is painted over by anything
            stacked above it — the sticky header (z-20), the cart panel (z-30)
            and modals (z-50) all did. 60 keeps a tooltip above every one of
            them, including tooltips on buttons inside a modal. */}
        <TooltipPrimitive.Positioner className="z-[60]" side={side} sideOffset={6}>
          <TooltipPrimitive.Popup className="rounded-lg bg-tooltip px-2.5 py-1.5 text-xs font-medium text-tooltip-foreground opacity-0 shadow-lg data-[open]:opacity-100">
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
