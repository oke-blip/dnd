"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export const Slider = React.forwardRef<
  React.ComponentRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex w-full touch-none select-none items-center",
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[var(--color-ink-3)] border border-[var(--color-gold)]/20">
      <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-[var(--color-blood)] to-[var(--color-gold)]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      className={cn(
        "block h-5 w-5 rounded-full",
        "bg-[var(--color-parchment)] border-2 border-[var(--color-gold)]",
        "shadow-[0_0_12px_rgba(201,162,78,0.6)]",
        "transition-colors hover:bg-[var(--color-gold-bright)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        "disabled:pointer-events-none disabled:opacity-50 cursor-grab active:cursor-grabbing",
      )}
    />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;
