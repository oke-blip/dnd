"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { type WizardStep } from "@/lib/state/wizard";
import { Check } from "lucide-react";

interface StepDef {
  step: WizardStep;
  label: string;
  hint: string;
}

const STEPS: readonly StepDef[] = [
  { step: 1, label: "Race", hint: "Bloodline and bearing" },
  { step: 2, label: "Class", hint: "Trade and training" },
  { step: 3, label: "Background", hint: "Past life and training" },
  { step: 4, label: "Outfit", hint: "Scores, spells, and pack" },
  { step: 5, label: "Portrait", hint: "A face for the road" },
] as const;

/**
 * Read-only progress indicator. Steps are NOT clickable — navigation happens
 * exclusively through the wizard footer's prev/next buttons. The rail is
 * still keyboard-discoverable as a list of states.
 */
export function StepperRail({ current }: { current: WizardStep }) {
  return (
    <ol
      role="list"
      aria-label="Character creation progress"
      className="grid grid-cols-5 gap-1 max-w-4xl mx-auto px-4 py-2"
    >
      {STEPS.map((s) => {
        const isCurrent = s.step === current;
        const isPast = s.step < current;
        const isFuture = s.step > current;
        return (
          <li
            key={s.step}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "relative py-1.5 px-2 text-center border-b-2 select-none",
              isCurrent
                ? "border-[var(--color-gold)] text-[var(--color-gold-bright)]"
                : isPast
                  ? "border-[var(--color-gold)]/50 text-[var(--color-parchment)]"
                  : "border-[var(--color-gold)]/15 text-[var(--color-parchment-dim)]",
            )}
          >
            <div className="flex items-center justify-center gap-1.5 text-mono text-[10px] uppercase tracking-[0.2em]">
              {isPast ? (
                <Check className="h-3 w-3 text-[var(--color-gold)]" />
              ) : (
                <span className="text-mono text-[10px]">
                  {String(s.step).padStart(2, "0")}
                </span>
              )}
              <span className={cn(isFuture && "opacity-70")}>{s.label}</span>
            </div>
            <div className="text-[10px] italic text-[var(--color-parchment-dim)] mt-0.5 hidden lg:block leading-tight">
              {s.hint}
            </div>
            {isCurrent && (
              <motion.div
                layoutId="wizard-step-glow"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-[var(--color-gold)] shadow-[0_0_12px_rgba(201,162,78,0.6)]"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
