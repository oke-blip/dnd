"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SoundButton } from "@/components/sound-button";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
}

/**
 * Compact, fixed-height header for menu screens. Designed to fit inside a
 * `<ScreenHeader>` slot without stealing meaningful vertical space.
 */
export function PageHeader({
  title,
  subtitle,
  backHref = "/",
  backLabel = "Menu",
}: PageHeaderProps) {
  return (
    <div className="w-full max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
      <Link href={backHref}>
        <SoundButton
          variant="ghost"
          size="sm"
          hoverSfx="uiHover"
          clickSfx="uiBack"
          className="text-xs"
        >
          <ChevronLeft className="h-4 w-4" />
          {backLabel}
        </SoundButton>
      </Link>
      <div className="flex-1 text-center min-w-0">
        <h1 className="text-display text-gold text-2xl md:text-3xl tracking-[0.15em] truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body italic text-[var(--color-parchment-dim)] text-xs md:text-sm leading-tight">
            {subtitle}
          </p>
        )}
      </div>
      <span className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-parchment-dim)] hidden md:block w-[60px] text-right">
        Misfits
      </span>
    </div>
  );
}
