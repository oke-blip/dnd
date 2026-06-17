"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SoundButton } from "@/components/sound-button";

export type RollPhase =
  | "none"
  | "attack-prompt"
  | "attack-done"
  | "damage-prompt"
  | "damage-done"
  | "animating"
  | "enemy-turn";

export function DiceRollPanel({
  rollLabel,
  rollValue,
  damageRoll,
  rolling,
  rollPhase,
  onRollAttack,
  onRollDamage,
}: {
  rollLabel: string;
  rollValue: number | null;
  damageRoll: { d1: number; d2: number } | null;
  rolling: boolean;
  rollPhase: RollPhase;
  onRollAttack: () => void;
  onRollDamage: () => void;
}) {
  const showAttackBtn = rollPhase === "attack-prompt" && !rolling;
  const showDamageBtn = rollPhase === "damage-prompt" && !rolling;
  const isEnemyTurn = rollPhase === "enemy-turn";

  return (
    <div className="flex flex-col items-center py-1" data-coach-target="dice-panel">
      <motion.div
        key={rolling ? "rolling" : rollValue ?? "idle"}
        className={cn(
          "grid h-16 w-16 place-items-center rounded-full border-2 text-2xl font-display transition-game duration-200",
          rolling
            ? "animate-pulse border-[var(--color-gold-bright)] text-[var(--color-gold-bright)] scale-105"
            : "border-[var(--color-gold)]/45 text-[var(--color-parchment)]",
        )}
        initial={{ scale: 0.82, opacity: 0.6 }}
        animate={{ scale: rolling ? 1.05 : 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 22 }}
      >
        {rollValue ?? "—"}
      </motion.div>

      {damageRoll && (
        <p className="mt-1 text-[10px] text-[var(--color-parchment-2)]">
          2D6: {damageRoll.d1} + {damageRoll.d2} = {damageRoll.d1 + damageRoll.d2}
        </p>
      )}

      <p className="mt-2 text-center text-[10px] text-[var(--color-parchment-dim)]">
        {rollLabel}
      </p>

      {showAttackBtn && (
        <SoundButton variant="primary" size="sm" className="mt-2 w-full" onClick={onRollAttack}>
          Roll D20
        </SoundButton>
      )}
      {showDamageBtn && (
        <SoundButton variant="primary" size="sm" className="mt-2 w-full" onClick={onRollDamage}>
          Roll 2D6
        </SoundButton>
      )}
      {rolling && (
        <p className="mt-2 text-[10px] italic text-[var(--color-gold)]">
          {isEnemyTurn ? "Ghoul rolling…" : "Rolling…"}
        </p>
      )}
      {isEnemyTurn && !rolling && (
        <p className="mt-2 text-[10px] text-[var(--color-parchment-dim)]">
          Enemy turn in progress
        </p>
      )}
    </div>
  );
}
