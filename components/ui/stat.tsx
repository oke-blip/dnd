import * as React from "react";
import { cn } from "@/lib/utils";

interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  modifier?: string;
  emphasis?: boolean;
}

export function Stat({
  label,
  value,
  modifier,
  emphasis,
  className,
  ...rest
}: StatProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border border-[var(--color-gold)]/30 bg-[var(--color-ink-2)]/60 px-3 py-2",
        emphasis && "border-[var(--color-gold)] shadow-[0_0_18px_rgba(201,162,78,0.25)]",
        className,
      )}
      {...rest}
    >
      <span className="text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-parchment-dim)]">
        {label}
      </span>
      <span className="text-mono text-2xl font-bold text-[var(--color-parchment)] leading-none mt-1">
        {value}
      </span>
      {modifier !== undefined && (
        <span className="text-mono text-xs text-[var(--color-gold)] mt-0.5">
          {modifier}
        </span>
      )}
    </div>
  );
}
