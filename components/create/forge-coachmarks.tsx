"use client";

import * as React from "react";
import { X, ChevronRight } from "lucide-react";
import { SoundButton } from "@/components/sound-button";
import type { WizardStep } from "@/lib/state/wizard";

const STORAGE_KEY = "mm.forge.coachmarks.v1.dismissed";

const COACHMARKS: Record<WizardStep, string[]> = {
  1: [
    "Click a race card to lock your bloodline.",
    "Read the right panel for racial traits and ability rules.",
    "Use Continue to move forward.",
  ],
  2: [
    "Pick your class first. Preview locks after selection.",
    "Check hit die, saves, and class features in the right panel.",
    "Continue when class is selected.",
  ],
  3: [
    "Choose one background that fits your character story.",
    "Background affects legal proficiencies and starting options.",
    "Continue after selecting a background.",
  ],
  4: [
    "Set ability scores, then choose skills and spells.",
    "Illegal choices are locked to keep combinations valid.",
    "Build your starting pack from allowed equipment.",
  ],
  5: [
    "Generate portraits after entering or randomizing prompt text.",
    "Select one portrait variant before forging.",
    "Forge Misfit saves the complete character sheet.",
  ],
};

export function ForgeCoachmarks({ step }: { step: WizardStep }) {
  const [dismissed, setDismissed] = React.useState(true);
  const [index, setIndex] = React.useState(0);
  const steps = COACHMARKS[step];

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const value = window.localStorage.getItem(STORAGE_KEY);
    setDismissed(value === "1");
    setIndex(0);
  }, [step]);

  if (dismissed) return null;

  const text = steps[index] ?? steps[0];
  return (
    <div className="fixed z-40 bottom-22 right-4 md:right-6 w-[min(22rem,calc(100vw-2rem))]">
      <div className="ornate-panel p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
              Forge Guide · Step {step}
            </div>
            <p className="mt-1 text-xs text-[var(--color-parchment)] leading-relaxed">
              {text}
            </p>
          </div>
          <SoundButton
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => {
              setDismissed(true);
              if (typeof window !== "undefined") {
                window.localStorage.setItem(STORAGE_KEY, "1");
              }
            }}
          >
            <X className="h-3.5 w-3.5" />
          </SoundButton>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            className="text-[10px] italic text-[var(--color-parchment-dim)] hover:text-[var(--color-parchment)]"
            onClick={() => setIndex(0)}
          >
            restart hints
          </button>
          <SoundButton
            variant="secondary"
            size="sm"
            onClick={() => setIndex((v) => (v + 1) % steps.length)}
          >
            Next tip
            <ChevronRight className="h-3 w-3" />
          </SoundButton>
        </div>
      </div>
    </div>
  );
}

export function CoachmarkResetButton() {
  return (
    <button
      type="button"
      className="text-[10px] italic text-[var(--color-parchment-dim)] hover:text-[var(--color-parchment)]"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(STORAGE_KEY);
          window.location.reload();
        }
      }}
    >
      Show tutorial
    </button>
  );
}

