"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  className,
  id,
}: SwitchProps) {
  return (
    <button
      id={id}
      role="switch"
      type="button"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-12 shrink-0 items-center border border-[var(--color-gold)]/40 transition-colors cursor-pointer",
        checked
          ? "bg-[var(--color-blood)]/70"
          : "bg-[var(--color-ink-3)]",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        className,
      )}
    >
      <span
        className={cn(
          "block h-5 w-5 border border-[var(--color-gold)] bg-[var(--color-parchment)] transition-transform",
          checked ? "translate-x-6" : "translate-x-0",
        )}
      />
    </button>
  );
}
