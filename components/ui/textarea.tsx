"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex w-full min-h-24 px-4 py-3",
      "bg-[var(--color-ink)]/70 border border-[var(--color-gold)]/30",
      "text-[var(--color-parchment)] placeholder:text-[var(--color-parchment-dim)] italic",
      "font-body text-base leading-relaxed",
      "focus-visible:outline-none focus-visible:border-[var(--color-gold)] focus-visible:shadow-[0_0_18px_rgba(201,162,78,0.18)]",
      "transition-all resize-y",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
