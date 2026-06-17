"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-display tracking-[0.12em] uppercase " +
    "transition-all duration-200 select-none " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-ink)] " +
    "disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-blood)] text-[var(--color-parchment)] border border-[var(--color-gold)]/40 " +
          "shadow-[inset_0_1px_0_rgba(230,194,114,0.2),0_4px_18px_rgba(122,28,28,0.4)] " +
          "hover:bg-[var(--color-blood-bright)] hover:border-[var(--color-gold)]/80 hover:shadow-[inset_0_1px_0_rgba(230,194,114,0.35),0_6px_24px_rgba(176,42,42,0.6)] " +
          "active:translate-y-px",
        secondary:
          "bg-[var(--color-ink-2)] text-[var(--color-parchment)] border border-[var(--color-gold)]/30 " +
          "hover:bg-[var(--color-ink-3)] hover:border-[var(--color-gold)]/70 hover:text-[var(--color-gold-bright)] " +
          "active:translate-y-px",
        ghost:
          "bg-transparent text-[var(--color-parchment)] border border-transparent " +
          "hover:text-[var(--color-gold-bright)] hover:bg-[var(--color-ink-2)]/40",
        link:
          "bg-transparent text-[var(--color-gold)] underline-offset-4 hover:text-[var(--color-gold-bright)] hover:underline",
        menu:
          "bg-transparent border-y border-transparent text-[var(--color-parchment)] " +
          "hover:text-[var(--color-gold-bright)] hover:border-[var(--color-gold)]/40 " +
          "hover:[text-shadow:0_0_12px_rgba(230,194,114,0.5)]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
        xl: "h-14 px-10 text-lg",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
