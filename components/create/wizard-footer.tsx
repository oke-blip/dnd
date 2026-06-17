"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { SoundButton } from "@/components/sound-button";
import type { WizardStep } from "@/lib/state/wizard";

interface WizardFooterProps {
  slot: number;
  step: WizardStep;
  canAdvance: boolean;
  advanceLabel?: string;
  onAdvance?: () => void;
  hint?: React.ReactNode;
}

/**
 * Renders the wizard's always-visible action bar. This must be placed as a
 * direct flex-sibling of the scrolling step content, NOT with position:sticky,
 * so that primary actions are guaranteed to never leave the viewport.
 */
export function WizardFooter({
  slot,
  step,
  canAdvance,
  advanceLabel,
  onAdvance,
  hint,
}: WizardFooterProps) {
  const prev = step === 1 ? `/slots` : `/create/${slot}/step/${step - 1}`;
  const next = step === 5 ? null : `/create/${slot}/step/${step + 1}`;

  return (
    <div className="shrink-0 border-t border-[var(--color-gold)]/30 bg-[var(--color-ink)]/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <Link href={prev}>
          <SoundButton variant="secondary" size="md" clickSfx="uiBack">
            <ChevronLeft className="h-4 w-4" />
            {step === 1 ? "Cancel" : "Back"}
          </SoundButton>
        </Link>

        {hint && (
          <div className="hidden md:block text-xs italic text-[var(--color-parchment-dim)] text-center flex-1 px-4 truncate">
            {hint}
          </div>
        )}

        {next ? (
          <Link
            href={canAdvance ? next : "#"}
            aria-disabled={!canAdvance}
            tabIndex={canAdvance ? 0 : -1}
            onClick={(e) => {
              if (!canAdvance) e.preventDefault();
              else onAdvance?.();
            }}
          >
            <SoundButton
              variant="primary"
              size="md"
              disabled={!canAdvance}
              clickSfx="uiSelect"
            >
              {advanceLabel ?? "Continue"}
              <ChevronRight className="h-4 w-4" />
            </SoundButton>
          </Link>
        ) : (
          <SoundButton
            variant="primary"
            size="md"
            disabled={!canAdvance}
            clickSfx="uiSelect"
            onClick={onAdvance}
          >
            <Check className="h-4 w-4" />
            {advanceLabel ?? "Forge"}
          </SoundButton>
        )}
      </div>
    </div>
  );
}
