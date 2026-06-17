import type { AbilityScores } from "./types";
import {
  COMPENDIUM_CLASSES,
  COMPENDIUM_RACES,
} from "./compendium/generated";

export const RACES = COMPENDIUM_RACES;
export const STARTER_RACES = RACES.filter((r) => r.tier === "starter");
export const VARIANT_RACES = RACES.filter((r) => r.tier === "variant");

export function getRace(id: string) {
  return RACES.find((r) => r.id === id);
}

/** Fixed racial bonuses plus any player-chosen flexible ASI. */
export function getRacialBonuses(
  raceId: string,
  racialAsi?: Partial<AbilityScores>,
): Partial<AbilityScores> {
  const race = getRace(raceId);
  if (!race) return {};
  const out: Partial<AbilityScores> = { ...race.abilityBonuses };
  if (race.asiMode !== "fixed" && racialAsi) {
    for (const [ab, val] of Object.entries(racialAsi)) {
      const key = ab as keyof AbilityScores;
      if (typeof val === "number") {
        out[key] = (out[key] ?? 0) + val;
      }
    }
  }
  return out;
}
