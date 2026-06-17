"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function SlashEffect({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (!active) return;
    setTick((v) => v + 1);
  }, [active]);

  if (!active) return null;

  return (
    <div
      key={tick}
      className={cn("pointer-events-none absolute inset-0 z-30 overflow-visible", className)}
      aria-hidden
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full slash-effect-svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="slashGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="45%" stopColor="rgba(255,220,200,1)" />
            <stop offset="100%" stopColor="rgba(220,40,40,0.95)" />
          </linearGradient>
        </defs>
        <line
          x1="8"
          y1="92"
          x2="92"
          y2="8"
          stroke="url(#slashGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          className="slash-line"
        />
        <line
          x1="15"
          y1="85"
          x2="85"
          y2="15"
          stroke="rgba(255,80,80,0.55)"
          strokeWidth="12"
          strokeLinecap="round"
          className="slash-glow"
        />
      </svg>
    </div>
  );
}

export function FloatingDamage({
  amount,
  active,
}: {
  amount: number;
  active: boolean;
}) {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (!active) return;
    setTick((v) => v + 1);
  }, [active, amount]);

  if (!active) return null;
  return (
    <div
      key={tick}
      className="pointer-events-none absolute -top-3 left-1/2 z-40 floating-damage text-xl font-display text-[var(--color-blood-bright)] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
    >
      −{amount}
    </div>
  );
}

export function DamageFlashSprite({
  active,
  children,
  className,
}: {
  active: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative h-full w-full", active && "hit-flash-sprite", className)}>
      {children}
    </div>
  );
}
