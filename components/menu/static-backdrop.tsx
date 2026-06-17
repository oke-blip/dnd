"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/lib/state/settings";

interface StaticBackdropProps {
  src: string;
  className?: string;
}

/**
 * Fixed, full-viewport background image. Single static asset — no carousel.
 * A very subtle ken-burns drift is applied unless reduce-motion is on or
 * the vignette setting is off (then it's a true freeze).
 */
export function StaticBackdrop({ src, className }: StaticBackdropProps) {
  const reduceMotion = useSettingsStore((s) => s.video.reduceMotion);
  const vignette = useSettingsStore((s) => s.video.vignette);

  return (
    <div
      className={cn(
        "fixed inset-0 z-0 overflow-hidden pointer-events-none",
        className,
      )}
      aria-hidden
    >
      <div
        className={cn(
          "absolute inset-0 bg-cover bg-center",
          !reduceMotion && "ken-burns",
        )}
        style={{ backgroundImage: `url(${src})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-ink)]/45 via-[var(--color-ink)]/70 to-[var(--color-ink)]/95" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(11,10,15,0.85)_85%)]" />
      {vignette && (
        <div className="absolute inset-0 shadow-[inset_0_0_240px_rgba(0,0,0,1)]" />
      )}
    </div>
  );
}
