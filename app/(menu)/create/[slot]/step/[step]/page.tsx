"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { StepperRail } from "@/components/create/stepper-rail";
import { CoachmarkResetButton, ForgeCoachmarks } from "@/components/create/forge-coachmarks";
import { StepRace } from "@/components/create/step-race";
import { StepClass } from "@/components/create/step-class";
import { StepBackground } from "@/components/create/step-background";
import { StepAttributesInventory } from "@/components/create/step-attributes-inventory";
import { StepPortrait } from "@/components/create/step-portrait";
import {
  isStepReachable,
  useWizardStore,
  type WizardStep,
} from "@/lib/state/wizard";

export default function StepPage() {
  const params = useParams<{ slot: string; step: string }>();
  const router = useRouter();
  const draft = useWizardStore((s) => s.draft);

  const slot = Number(params.slot);
  const step = Number(params.step) as WizardStep;

  useEffect(() => {
    if (!Number.isInteger(step) || step < 1 || step > 5) {
      router.replace(`/create/${slot}/step/1`);
      return;
    }
    if (!isStepReachable(step, draft)) {
      for (let s = step - 1; s >= 1; s--) {
        if (isStepReachable(s as WizardStep, draft)) {
          router.replace(`/create/${slot}/step/${s}`);
          return;
        }
      }
      router.replace(`/create/${slot}/step/1`);
    }
  }, [step, slot, draft, router]);

  if (!Number.isInteger(slot) || slot < 1 || slot > 3) {
    return null;
  }

  return (
    <section className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <header className="shrink-0">
        <div className="max-w-6xl mx-auto px-6 pt-3 pb-1 flex items-center justify-between text-xs font-mono uppercase tracking-[0.25em]">
          <span className="text-[var(--color-parchment-dim)]">
            Slot {slot}
          </span>
          <span className="text-gold candle-flicker text-[var(--color-gold)] tracking-[0.18em]">
            Character Forge
          </span>
          <span className="text-[var(--color-parchment-dim)]">
            Step {step} / 5
          </span>
        </div>
        <div className="max-w-6xl mx-auto px-6 pb-1 flex justify-end">
          <CoachmarkResetButton />
        </div>
        <div className="border-b border-[var(--color-gold)]/20">
          <StepperRail current={step} />
        </div>
      </header>

      {step === 1 && <StepRace slot={slot} />}
      {step === 2 && <StepClass slot={slot} />}
      {step === 3 && <StepBackground slot={slot} />}
      {step === 4 && <StepAttributesInventory slot={slot} />}
      {step === 5 && <StepPortrait slot={slot} />}
      <ForgeCoachmarks step={step} />
    </section>
  );
}
