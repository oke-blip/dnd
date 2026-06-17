"use client";

import * as React from "react";
import { ChevronRight, X } from "lucide-react";
import { SoundButton } from "@/components/sound-button";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "mm.combat.coachmarks.v1.dismissed";

export type CombatCoachStep =
  | "move"
  | "attack-menu"
  | "pick-action"
  | "skills"
  | "cantrips"
  | "spells"
  | "strike";

const STEPS: Record<
  CombatCoachStep,
  { title: string; body: string; target?: string; nextLabel?: string }
> = {
  move: {
    title: "Your Turn",
    body: "Choose Move to reposition, or Action to attack. Movement uses Chebyshev distance (5 ft per tile).",
    target: "turn-move-btn",
    nextLabel: "Next",
  },
  "attack-menu": {
    title: "Action Economy",
    body: "Press Action to open the combat hub — Basic Strike, Class Skills, Cantrips, and Spells.",
    target: "turn-action-btn",
    nextLabel: "Next",
  },
  "pick-action": {
    title: "Select Ability",
    body: "Pick an attack from the list. Range and line of sight are enforced — you cannot strike through obstacles.",
    target: "pick-action",
    nextLabel: "Next",
  },
  skills: {
    title: "Class Skills",
    body: "Combat skills use your class training. Each skill has its own range — melee (5 ft) or ranged (30–120 ft).",
    target: "skill-menu",
    nextLabel: "Next",
  },
  cantrips: {
    title: "Cantrips",
    body: "Cantrips are free to cast and do not use spell slots. They still cost your main action.",
    target: "cantrip-menu",
    nextLabel: "Next",
  },
  spells: {
    title: "Spell Slots",
    body: "Leveled spells consume a slot. When slots reach 0, spells are locked until you rest.",
    target: "spell-menu",
    nextLabel: "Next",
  },
  strike: {
    title: "Confirm Target",
    body: "Click the ghoul if it is highlighted, then Confirm Target. Out-of-range or blocked targets cannot be selected.",
    target: "strike-btn",
    nextLabel: "Got it",
  },
};

export function CombatCoachmarks({
  step,
  hasCantrips,
  hasSpells,
  hasSkills,
  onNext,
  onDismiss,
}: {
  step: CombatCoachStep | null;
  hasCantrips: boolean;
  hasSpells: boolean;
  hasSkills?: boolean;
  onNext?: () => void;
  onDismiss?: () => void;
}) {
  const [dismissed, setDismissed] = React.useState(true);
  const [spot, setSpot] = React.useState<DOMRect | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setDismissed(window.localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  const info = step ? STEPS[step] : null;

  React.useEffect(() => {
    if (!info?.target || dismissed || !step) {
      setSpot(null);
      return;
    }
    const update = () => {
      const el = document.querySelector(`[data-coach-target="${info.target}"]`);
      setSpot(el ? el.getBoundingClientRect() : null);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const id = window.setInterval(update, 400);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.clearInterval(id);
    };
  }, [dismissed, info?.target, step]);

  const dismissAll = React.useCallback(() => {
    setDismissed(true);
    window.localStorage.setItem(STORAGE_KEY, "1");
    onDismiss?.();
  }, [onDismiss]);

  if (dismissed || !step || !info) return null;

  const skipCantrips = step === "cantrips" && !hasCantrips;
  const skipSpells = step === "spells" && !hasSpells;
  const skipSkills = step === "skills" && !hasSkills;
  if (skipCantrips || skipSpells || skipSkills) return null;

  const isLast = step === "strike";
  const nextLabel = info.nextLabel ?? "Next";

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[55] bg-black/45" />
      {spot && (
        <div
          className="pointer-events-none fixed z-[56] rounded-md ring-2 ring-[var(--color-gold-bright)] ring-offset-2 ring-offset-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
          style={{
            left: spot.left - 4,
            top: spot.top - 4,
            width: spot.width + 8,
            height: spot.height + 8,
          }}
        />
      )}
      <div className="pointer-events-auto fixed z-[57] bottom-24 left-1/2 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2">
        <div className="ornate-panel p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
                Battle Guide · {info.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-parchment)]">
                {info.body}
              </p>
            </div>
            <SoundButton
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={dismissAll}
              aria-label="Dismiss battle guide"
            >
              <X className="h-3.5 w-3.5" />
            </SoundButton>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className="text-[10px] italic text-[var(--color-parchment-dim)] hover:text-[var(--color-parchment)]"
              onClick={dismissAll}
            >
              Got it, hide guide
            </button>
            <SoundButton
              variant="secondary"
              size="sm"
              onClick={() => {
                if (isLast) {
                  dismissAll();
                } else {
                  onNext?.();
                }
              }}
            >
              {nextLabel}
              {!isLast && <ChevronRight className="h-3 w-3" />}
            </SoundButton>
          </div>
        </div>
      </div>
    </>
  );
}

export function nextCoachStep(
  current: CombatCoachStep,
  opts: { hasCantrips: boolean; hasSpells: boolean; hasSkills?: boolean },
): CombatCoachStep | null {
  const order: CombatCoachStep[] = [
    "move",
    "attack-menu",
    "pick-action",
    ...(opts.hasSkills ? (["skills"] as const) : []),
    ...(opts.hasCantrips ? (["cantrips"] as const) : []),
    ...(opts.hasSpells ? (["spells"] as const) : []),
    "strike",
  ];
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
}

export function CombatCoachReset() {
  return (
    <button
      type="button"
      className={cn(
        "text-[10px] italic text-[var(--color-parchment-dim)] hover:text-[var(--color-parchment)]",
      )}
      onClick={() => {
        window.localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
      }}
    >
      Show battle guide
    </button>
  );
}
