"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-11 w-full px-4 py-2",
      "bg-[var(--color-ink)]/70 border border-[var(--color-gold)]/30",
      "text-[var(--color-parchment)] placeholder:text-[var(--color-parchment-dim)] italic",
      "font-body text-base",
      "focus-visible:outline-none focus-visible:border-[var(--color-gold)] focus-visible:shadow-[0_0_18px_rgba(201,162,78,0.18)]",
      "transition-all",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
