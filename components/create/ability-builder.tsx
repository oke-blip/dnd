"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { SoundButton } from "@/components/sound-button";
import {
  POINT_BUY_BUDGET,
  STANDARD_ARRAY,
  canDecreasePointBuy,
  canIncreasePointBuy,
  pointBuyTotal,
  unassignedStandardArrayValues,
  validateAbilityAssignment,
  type AbilityMethod,
} from "@/lib/dnd/ability-generation";
import {
  abilityModifier,
  finalize,
  formatModifier,
} from "@/lib/dnd/rules";
import {
  ABILITIES,
  ABILITY_LABELS,
  type Ability,
  type AbilityScores,
} from "@/lib/dnd/types";
import { cn } from "@/lib/utils";
import { useAudio } from "@/components/audio-provider";

interface AbilityBuilderProps {
  method: AbilityMethod;
  baseScores: Partial<AbilityScores>;
  raceId: string | null;
  classId: string | null;
  backgroundId: string | null;
  racialAsi?: Partial<AbilityScores>;
  onMethodChange: (method: AbilityMethod) => void;
  onAssignStandard: (ability: Ability, value: number | null) => void;
  onAdjustPointBuy: (ability: Ability, delta: 1 | -1) => void;
}

export function AbilityBuilder({
  method,
  baseScores,
  raceId,
  classId,
  backgroundId,
  racialAsi,
  onMethodChange,
  onAssignStandard,
  onAdjustPointBuy,
}: AbilityBuilderProps) {
  const { playSfx } = useAudio();
  const validation = validateAbilityAssignment(method, baseScores);
  const finalScores = React.useMemo(
    () =>
      finalize({
        raceId,
        classId,
        backgroundId,
        baseScores,
        racialAsi,
      }),
    [raceId, classId, backgroundId, baseScores, racialAsi],
  );

  const pool =
    method === "standard-array"
      ? unassignedStandardArrayValues(baseScores)
      : [];

  const pointSpent =
    method === "point-buy"
      ? pointBuyTotal(baseScores as AbilityScores)
      : 0;

  const pointBuyScores = React.useMemo(() => {
    const scores = { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 };
    for (const a of ABILITIES) {
      if (typeof baseScores[a] === "number") scores[a] = baseScores[a]!;
    }
    return scores;
  }, [baseScores]);

  return (
    <div className="ornate-panel shrink-0 flex flex-col">
      <div className="shrink-0 px-3 py-2 border-b border-[var(--color-gold)]/15 space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
            Ability Scores
          </h3>
          <span
            className={cn(
              "text-mono text-[10px] uppercase tracking-[0.18em]",
              validation.valid
                ? "text-[var(--color-parchment-dim)]"
                : "text-[var(--color-blood-bright)]",
            )}
          >
            {method === "point-buy"
              ? `${pointSpent} / ${POINT_BUY_BUDGET} pts`
              : validation.valid
                ? "Array assigned"
                : `${6 - pool.length} / 6 assigned`}
          </span>
        </div>

        <div className="flex gap-1">
          {(["standard-array", "point-buy"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                onMethodChange(m);
                playSfx("uiClick");
              }}
              className={cn(
                "flex-1 px-2 py-1 text-mono text-[10px] uppercase tracking-[0.16em] border transition-colors",
                method === m
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                  : "border-[var(--color-gold)]/25 text-[var(--color-parchment-dim)] hover:border-[var(--color-gold)]/50",
              )}
            >
              {m === "standard-array" ? "Standard Array" : "Point Buy"}
            </button>
          ))}
        </div>

        {method === "standard-array" && pool.length > 0 && (
          <div className="flex flex-wrap gap-1">
            <span className="text-[10px] italic text-[var(--color-parchment-dim)] w-full">
              Tap a value, then an ability to assign:
            </span>
            {pool.map((value) => (
              <StandardArrayChip
                key={`pool-${value}-${pool.filter((v) => v === value).length}`}
                value={value}
                onPick={(ability) => {
                  onAssignStandard(ability, value);
                  playSfx("uiSelect");
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-3 py-1">
        {ABILITIES.map((a) => {
          const base = baseScores[a];
          const final = finalScores[a];
          const mod = abilityModifier(final);
          const assigned = typeof base === "number";

          return (
            <div
              key={a}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-[var(--color-gold)]/10 last:border-0 py-1.5"
            >
              <div>
                <div className="text-mono text-xs text-[var(--color-gold)] tracking-[0.18em] uppercase">
                  {a}
                </div>
                <div className="text-[10px] italic text-[var(--color-parchment-dim)] leading-none">
                  {ABILITY_LABELS[a]}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                {method === "point-buy" && (
                  <>
                    <SoundButton
                      variant="secondary"
                      size="icon"
                      clickSfx="uiClick"
                      onClick={() => onAdjustPointBuy(a, -1)}
                      disabled={!canDecreasePointBuy(pointBuyScores, a)}
                      aria-label={`Decrease ${a}`}
                      className="h-7 w-7"
                    >
                      <Minus className="h-3 w-3" />
                    </SoundButton>
                    <div className="text-mono text-sm w-6 text-center text-[var(--color-parchment)]">
                      {pointBuyScores[a]}
                    </div>
                    <SoundButton
                      variant="secondary"
                      size="icon"
                      clickSfx="uiClick"
                      onClick={() => onAdjustPointBuy(a, +1)}
                      disabled={!canIncreasePointBuy(pointBuyScores, a)}
                      aria-label={`Increase ${a}`}
                      className="h-7 w-7"
                    >
                      <Plus className="h-3 w-3" />
                    </SoundButton>
                  </>
                )}

                {method === "standard-array" && (
                  <button
                    type="button"
                    onClick={() => {
                      if (assigned) {
                        onAssignStandard(a, null);
                        playSfx("uiBack");
                      }
                    }}
                    className={cn(
                      "min-w-[2.5rem] px-2 py-1 text-mono text-sm border transition-colors",
                      assigned
                        ? "border-[var(--color-gold)] text-[var(--color-parchment)] bg-[var(--color-gold)]/10 hover:bg-[var(--color-gold)]/20"
                        : "border-dashed border-[var(--color-gold)]/30 text-[var(--color-parchment-dim)]",
                    )}
                  >
                    {assigned ? base : "—"}
                  </button>
                )}

                <div className="text-right min-w-[3rem]">
                  <div className="text-mono text-xl text-[var(--color-parchment)] leading-none">
                    {final}
                  </div>
                  <div className="text-mono text-[10px] text-[var(--color-gold)]">
                    {formatModifier(mod)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] italic text-[var(--color-parchment-dim)] px-3 py-1.5 border-t border-[var(--color-gold)]/10">
        {method === "standard-array"
          ? `Assign ${STANDARD_ARRAY.join(", ")} before racial bonuses. Final column shows totals after race, class, and background.`
          : `Spend up to ${POINT_BUY_BUDGET} points (scores 8–15) before racial bonuses.`}
        {!validation.valid && validation.reason ? ` ${validation.reason}` : ""}
      </p>
    </div>
  );
}

function StandardArrayChip({
  value,
  onPick,
}: {
  value: number;
  onPick: (ability: Ability) => void;
}) {
  const [open, setOpen] = React.useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-mono text-xs px-2 py-1 border border-[var(--color-gold)]/50 text-[var(--color-gold)] bg-[var(--color-ink)]/60 hover:bg-[var(--color-gold)]/15"
      >
        {value}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-1 w-full p-2 border border-[var(--color-gold)]/30 bg-[var(--color-ink-2)]/80">
      <span className="text-[10px] text-[var(--color-gold)] w-full mb-1">
        Assign {value} to:
      </span>
      {ABILITIES.map((a) => (
        <button
          key={a}
          type="button"
          onClick={() => {
            onPick(a);
            setOpen(false);
          }}
          className="text-mono text-[10px] px-1.5 py-0.5 border border-[var(--color-gold)]/30 text-[var(--color-parchment)] hover:border-[var(--color-gold)]"
        >
          {a}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-[10px] italic text-[var(--color-parchment-dim)] ml-1"
      >
        cancel
      </button>
    </div>
  );
}
