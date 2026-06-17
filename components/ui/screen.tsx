import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * `Screen` is the standard page shell for Midnight Misfits.
 *
 * The game never page-scrolls. Every top-level route renders a `Screen` that
 * fills the menu layout's flex slot and provides three regions:
 *   - `<ScreenHeader>` — fixed at the top.
 *   - `<ScreenBody>` — the only place vertical overflow may happen (and only
 *     for an internal list/panel, NOT for the whole route).
 *   - `<ScreenFooter>` — fixed at the bottom for primary actions.
 *
 * Children inside `<ScreenBody>` should still use `min-h-0` and their own
 * internal scroll containers when their content might exceed the available
 * height.
 */

export function Screen({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex-1 min-h-0 flex flex-col overflow-hidden",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function ScreenHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn("shrink-0 border-b border-[var(--color-gold)]/15", className)}
    >
      {children}
    </header>
  );
}

export function ScreenBody({
  children,
  className,
  scroll = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** When true, this body itself scrolls. Prefer scrolling an inner list. */
  scroll?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex-1 min-h-0",
        scroll ? "overflow-y-auto" : "overflow-hidden",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ScreenFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <footer
      className={cn(
        "shrink-0 border-t border-[var(--color-gold)]/20 bg-[var(--color-ink)]/85 backdrop-blur",
        className,
      )}
    >
      {children}
    </footer>
  );
}
