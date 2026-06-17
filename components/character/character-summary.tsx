"use client";

import Image from "next/image";
import { ABILITIES, type Character } from "@/lib/dnd/types";
import { getRace } from "@/lib/dnd/races";
import { getClass } from "@/lib/dnd/classes";
import { getBackground } from "@/lib/dnd/backgrounds";
import { abilityModifier, formatModifier } from "@/lib/dnd/rules";
import { Stat } from "@/components/ui/stat";
import { getSpellById } from "@/lib/dnd/spells";
import { getItem, totalSlotCost } from "@/lib/dnd/items";

interface CharacterSummaryProps {
  character: Character;
  compact?: boolean;
}

export function CharacterSummary({
  character,
  compact = false,
}: CharacterSummaryProps) {
  const race = getRace(character.raceId);
  const cls = getClass(character.classId);
  const background = getBackground(character.backgroundId);
  const cantripNames = (character.cantripIds ?? [])
    .map((id) => getSpellById(id)?.name)
    .filter((v): v is string => !!v);
  const spellNames = (character.spellIds ?? [])
    .map((id) => getSpellById(id)?.name)
    .filter((v): v is string => !!v);
  const inventoryNames = character.inventory
    .map((id) => getItem(id)?.name ?? id)
    .slice(0, compact ? 3 : 8);
  const inventorySlotsUsed = totalSlotCost(character.inventory);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start gap-4">
        <div className="relative h-24 w-24 shrink-0 border border-[var(--color-gold)]/50 overflow-hidden bg-[var(--color-ink-3)]">
          {character.portraitUrl ? (
            <Image
              src={character.portraitUrl}
              alt={`Portrait of ${character.name}`}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-[var(--color-parchment-dim)] text-xs">
              No portrait
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-xl tracking-wider text-[var(--color-parchment)] truncate">
            {character.name || "Unnamed Misfit"}
          </h3>
          <p className="text-xs italic text-[var(--color-parchment-dim)]">
            Level {character.level} {race?.name ?? "—"} {cls?.name ?? "—"}
          </p>
          {background && (
            <p className="text-[10px] text-[var(--color-parchment-dim)]">
              Background: {background.name}
            </p>
          )}
          {character.campaignProgress ? (
            <p className="mt-1 text-[10px] text-mono uppercase tracking-[0.18em] text-[var(--color-gold)]">
              {character.campaignProgress.module} ·{" "}
              {character.campaignProgress.checkpoint}
            </p>
          ) : (
            <p className="mt-1 text-[10px] text-mono uppercase tracking-[0.18em] text-[var(--color-parchment-dim)]">
              Campaign · Not begun
            </p>
          )}
        </div>
      </div>

      {!compact && (
        <>
          <div className="grid grid-cols-6 gap-1.5 mt-4">
            {ABILITIES.map((a) => {
              const score = character.abilities[a];
              return (
                <Stat
                  key={a}
                  label={a}
                  value={score}
                  modifier={formatModifier(abilityModifier(score))}
                />
              );
            })}
          </div>
          {(character.skillProficiencies?.length ?? 0) > 0 && (
            <p className="mt-3 text-xs text-[var(--color-parchment-dim)]">
              Skills: {character.skillProficiencies!.join(", ")}
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-[var(--color-parchment-dim)]">
            <div>Cantrips: {cantripNames.length}</div>
            <div>Spells: {spellNames.length}</div>
            <div>Inventory: {character.inventory.length} items</div>
            <div>Slots Used: {inventorySlotsUsed}/10</div>
          </div>
          {cantripNames.length > 0 && (
            <p className="mt-2 text-xs text-[var(--color-parchment-dim)]">
              Cantrips: {cantripNames.join(", ")}
            </p>
          )}
          {spellNames.length > 0 && (
            <p className="mt-1 text-xs text-[var(--color-parchment-dim)]">
              Spells: {spellNames.join(", ")}
            </p>
          )}
          {inventoryNames.length > 0 && (
            <p className="mt-1 text-xs text-[var(--color-parchment-dim)]">
              Inventory: {inventoryNames.join(", ")}
              {character.inventory.length > inventoryNames.length ? " …" : ""}
            </p>
          )}
        </>
      )}
    </div>
  );
}
