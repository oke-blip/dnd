"use client";

import { useWizardStore } from "@/lib/state/wizard";
import { getRace } from "@/lib/dnd/races";
import {
  ABILITIES,
  ABILITY_LABELS,
  type Ability,
} from "@/lib/dnd/types";
import { cn } from "@/lib/utils";
import { useAudio } from "@/components/audio-provider";

export function RacialAsiPicker({ raceId }: { raceId: string }) {
  const racialAsi = useWizardStore((s) => s.draft.racialAsi);
  const setRacialAsi = useWizardStore((s) => s.setRacialAsi);
  const { playSfx } = useAudio();
  const race = getRace(raceId);

  if (!race || race.asiMode === "fixed") return null;

  const fixedLabel = Object.entries(race.abilityBonuses)
    .map(([ab, v]) => `+${v} ${ab}`)
    .join(", ");

  const pick = (ability: Ability, bonus: 1 | 2 | null) => {
    const next = { ...racialAsi };
    if (bonus === null) {
      delete next[ability];
    } else {
      next[ability] = bonus;
    }
    setRacialAsi(next);
    playSfx("uiClick");
  };

  const mode =
    race.asiMode === "pick-two-one" ? "pick-two-one" : "flexible-2024";

  return (
    <div className="ornate-panel shrink-0 flex flex-col">
      <div className="shrink-0 px-3 py-2 border-b border-[var(--color-gold)]/15">
        <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
          Bloodline Ability Bonuses
        </h3>
        {fixedLabel && (
          <p className="text-[10px] italic text-[var(--color-parchment-dim)] mt-1">
            Fixed: {fixedLabel}
          </p>
        )}
        <p className="text-[10px] italic text-[var(--color-parchment-dim)] mt-0.5">
          {mode === "pick-two-one"
            ? "Choose two abilities to increase by +1."
            : "Choose +2/+1 on two abilities, or +1 on three different abilities."}
        </p>
      </div>

      <div className="px-3 py-2 grid grid-cols-3 sm:grid-cols-6 gap-2">
        {ABILITIES.map((a) => {
          const val = racialAsi[a];
          return (
            <div key={a} className="text-center">
              <div className="text-mono text-[10px] text-[var(--color-gold)] uppercase">
                {a}
              </div>
              <div className="text-[9px] italic text-[var(--color-parchment-dim)] mb-1 truncate">
                {ABILITY_LABELS[a]}
              </div>
              <div className="flex justify-center gap-0.5">
                {mode === "flexible-2024" && (
                  <AsiBtn
                    label="+2"
                    active={val === 2}
                    onClick={() => pick(a, val === 2 ? null : 2)}
                  />
                )}
                <AsiBtn
                  label="+1"
                  active={val === 1}
                  onClick={() => pick(a, val === 1 ? null : 1)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AsiBtn({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "text-mono text-[10px] px-1.5 py-0.5 border transition-colors min-w-[2rem]",
        active
          ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]"
          : "border-[var(--color-gold)]/25 text-[var(--color-parchment-dim)] hover:border-[var(--color-gold)]/60",
      )}
    >
      {label}
    </button>
  );
}
