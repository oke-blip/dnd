"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Game-style scroll region — use inside a `min-h-0` flex/grid child so only
 * this panel scrolls, never the page.
 */
export function ForgeScroll({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "game-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Step content between the stepper header and wizard footer. */
export function ForgeStepRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {children}
    </div>
  );
}

/** Main body region — fills remaining height above the footer. */
export function ForgeBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-6 py-3 overflow-hidden flex flex-col",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ForgeStepIntro({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="shrink-0 space-y-2">
      <h2 className="font-display text-base md:text-lg text-[var(--color-gold)] tracking-[0.18em] uppercase">
        {title}
      </h2>
      <p className="text-xs italic text-[var(--color-parchment-dim)]">
        {description}
      </p>
      {children}
    </div>
  );
}

/** List column + optional preview aside on large screens. */
export function ForgeListColumn({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("min-h-0 flex flex-col overflow-hidden gap-3", className)}
    >
      {children}
    </div>
  );
}

export function ForgePreviewAside({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn("min-h-0 hidden lg:flex flex-col overflow-hidden", className)}
    >
      {children}
    </aside>
  );
}

/**
 * Two equal-height panels on mobile (stacked), side-by-side on lg.
 * Each child should be `min-h-0 flex flex-col` with an inner ForgeScroll.
 */
export function ForgeDualPane({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-2 gap-4 overflow-hidden min-h-0">
      <section className="min-h-0 flex-1 flex flex-col overflow-hidden basis-0 lg:basis-auto">
        {left}
      </section>
      <section className="min-h-0 flex-1 flex flex-col overflow-hidden basis-0 lg:basis-auto">
        {right}
      </section>
    </div>
  );
}
