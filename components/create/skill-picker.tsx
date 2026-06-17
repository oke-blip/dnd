"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAudio } from "@/components/audio-provider";

interface SkillPickerProps {
  options: readonly string[];
  selected: string[];
  requiredCount: number;
  onToggle: (skill: string) => void;
}

export function SkillPicker({
  options,
  selected,
  requiredCount,
  onToggle,
}: SkillPickerProps) {
  const { playSfx } = useAudio();
  const atLimit = selected.length >= requiredCount;

  return (
    <div className="ornate-panel shrink-0 flex flex-col">
      <div className="shrink-0 px-3 py-2 border-b border-[var(--color-gold)]/15 flex items-baseline justify-between">
        <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
          Skill Proficiencies
        </h3>
        <span
          className={cn(
            "text-mono text-[10px] uppercase tracking-[0.18em]",
            selected.length === requiredCount
              ? "text-[var(--color-gold)]"
              : "text-[var(--color-parchment-dim)]",
          )}
        >
          {selected.length} / {requiredCount}
        </span>
      </div>

      <div className="p-3 grid grid-cols-2 gap-2">
        {options.map((skill) => {
          const isSelected = selected.includes(skill);
          const disabled = !isSelected && atLimit;
          return (
            <motion.button
              key={skill}
              type="button"
              onClick={() => {
                if (disabled) {
                  playSfx("uiError");
                  return;
                }
                onToggle(skill);
                playSfx(isSelected ? "uiBack" : "uiSelect");
              }}
              whileTap={{ scale: 0.98 }}
              disabled={disabled}
              className={cn(
                "text-left px-2.5 py-2 border text-xs transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
                isSelected
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/10 text-[var(--color-parchment)]"
                  : "border-[var(--color-gold)]/20 text-[var(--color-parchment-2)] hover:border-[var(--color-gold)]/50",
                disabled && "opacity-40 cursor-not-allowed",
              )}
            >
              {skill}
            </motion.button>
          );
        })}
      </div>

      <p className="text-[10px] italic text-[var(--color-parchment-dim)] px-3 py-1.5 border-t border-[var(--color-gold)]/10">
        Choose {requiredCount} from your class skill list — standard 5e
        character creation.
      </p>
    </div>
  );
}
