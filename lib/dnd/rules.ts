import { getClass } from "./classes";
import { getRace, getRacialBonuses } from "./races";
import { getBackground } from "./backgrounds";
import { getSpellsForClass } from "./spells";
import {
  ABILITIES,
  BASE_ABILITY_SCORES,
  type Ability,
  type AbilityScores,
} from "./types";

export const MIN_ABILITY = 8;
export const MAX_ABILITY = 20;

function add(
  scores: AbilityScores,
  bonuses: Partial<AbilityScores> | undefined,
): AbilityScores {
  if (!bonuses) return scores;
  const next = { ...scores };
  for (const a of ABILITIES) {
    const b = bonuses[a];
    if (typeof b === "number") next[a] += b;
  }
  return next;
}

export function applyRace(
  scores: AbilityScores,
  raceId: string | null | undefined,
  racialAsi?: Partial<AbilityScores>,
): AbilityScores {
  if (!raceId) return scores;
  return add(scores, getRacialBonuses(raceId, racialAsi));
}

export function applyClass(
  scores: AbilityScores,
  classId: string | null | undefined,
): AbilityScores {
  if (!classId) return scores;
  const cls = getClass(classId);
  return add(scores, cls?.abilityBonuses);
}

export function applyBackground(
  scores: AbilityScores,
  backgroundId: string | null | undefined,
): AbilityScores {
  if (!backgroundId) return scores;
  const background = getBackground(backgroundId);
  return add(scores, background?.abilityBonuses);
}

export interface FinalizeInput {
  raceId?: string | null;
  classId?: string | null;
  backgroundId?: string | null;
  baseScores?: Partial<AbilityScores> | AbilityScores;
  racialAsi?: Partial<AbilityScores>;
}

/**
 * PHB-style pipeline: assigned base scores -> race -> class -> background.
 * Final scores are clamped to [MIN_ABILITY, MAX_ABILITY].
 */
export function finalize(input: FinalizeInput): AbilityScores {
  let scores: AbilityScores = { ...BASE_ABILITY_SCORES };
  if (input.baseScores) {
    for (const a of ABILITIES) {
      const v = input.baseScores[a];
      if (typeof v === "number") scores[a] = v;
    }
  }
  scores = applyRace(scores, input.raceId, input.racialAsi);
  scores = applyClass(scores, input.classId);
  scores = applyBackground(scores, input.backgroundId);
  for (const a of ABILITIES) {
    scores[a] = Math.min(MAX_ABILITY, Math.max(MIN_ABILITY, scores[a]));
  }
  return scores;
}

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function validateSkillPicks(
  selected: string[],
  options: readonly string[],
  requiredCount: number,
): { valid: boolean; reason?: string } {
  if (selected.length !== requiredCount) {
    return {
      valid: false,
      reason: `Choose ${requiredCount} skill${requiredCount === 1 ? "" : "s"} from your class list.`,
    };
  }
  const invalid = selected.some((s) => !options.includes(s));
  if (invalid) {
    return { valid: false, reason: "Selected skills must come from your class list." };
  }
  if (new Set(selected).size !== selected.length) {
    return { valid: false, reason: "Each skill can only be chosen once." };
  }
  return { valid: true };
}

export function validateRacialAsi(
  raceId: string | null | undefined,
  racialAsi: Partial<AbilityScores> | undefined,
): { valid: boolean; reason?: string } {
  if (!raceId) return { valid: true };
  const race = getRace(raceId);
  if (!race || race.asiMode === "fixed") return { valid: true };

  const picks = racialAsi ?? {};
  const entries = ABILITIES.filter((a) => (picks[a] ?? 0) > 0);

  if (race.asiMode === "pick-two-one") {
    const plusOnes = entries.filter((a) => picks[a] === 1);
    if (plusOnes.length !== 2) {
      return {
        valid: false,
        reason: "Choose two abilities (+1 each) for your bloodline bonus.",
      };
    }
    return { valid: true };
  }

  if (race.asiMode === "flexible-2024") {
    const plusTwo = entries.find((a) => picks[a] === 2);
    const plusOnes = entries.filter((a) => picks[a] === 1);
    const threeOnes = plusOnes.length === 3 && !plusTwo;
    const twoOne = plusTwo && plusOnes.length === 1;
    if (!threeOnes && !twoOne) {
      return {
        valid: false,
        reason: "Assign +2/+1 to two abilities, or +1 to three different abilities.",
      };
    }
    return { valid: true };
  }

  return { valid: true };
}

const SPELL_COUNT_BY_CLASS: Record<string, { cantrips: number; spells: number }> = {
  artificer: { cantrips: 2, spells: 2 },
  bard: { cantrips: 2, spells: 4 },
  cleric: { cantrips: 3, spells: 2 },
  druid: { cantrips: 2, spells: 2 },
  sorcerer: { cantrips: 4, spells: 2 },
  warlock: { cantrips: 2, spells: 2 },
  wizard: { cantrips: 3, spells: 6 },
};

export function getSpellSelectionRequirements(classId: string | null | undefined) {
  if (!classId) return { cantrips: 0, spells: 0 };
  return SPELL_COUNT_BY_CLASS[classId] ?? { cantrips: 0, spells: 0 };
}

export function validateSpellSelections(input: {
  classId?: string | null;
  cantripIds?: string[];
  spellIds?: string[];
}): { valid: boolean; reason?: string } {
  const { cantrips, spells } = getSpellSelectionRequirements(input.classId);
  const selectedCantrips = input.cantripIds ?? [];
  const selectedSpells = input.spellIds ?? [];

  if (!input.classId || (cantrips === 0 && spells === 0)) return { valid: true };

  const legal = getSpellsForClass(input.classId);
  const legalSet = new Set(legal.map((s) => s.id));

  if (selectedCantrips.length !== cantrips) {
    return {
      valid: false,
      reason: `Choose ${cantrips} cantrip${cantrips === 1 ? "" : "s"} for your class.`,
    };
  }
  if (selectedSpells.length !== spells) {
    return {
      valid: false,
      reason: `Choose ${spells} level-1 spell${spells === 1 ? "" : "s"} for your class.`,
    };
  }
  if (new Set(selectedCantrips).size !== selectedCantrips.length) {
    return { valid: false, reason: "Cantrip choices cannot repeat." };
  }
  if (new Set(selectedSpells).size !== selectedSpells.length) {
    return { valid: false, reason: "Spell choices cannot repeat." };
  }
  if ([...selectedCantrips, ...selectedSpells].some((id) => !legalSet.has(id))) {
    return { valid: false, reason: "Selected spells must belong to your class list." };
  }

  const cantripSet = new Set(legal.filter((s) => s.level === 0).map((s) => s.id));
  if (selectedCantrips.some((id) => !cantripSet.has(id))) {
    return { valid: false, reason: "Cantrip list includes non-cantrip spells." };
  }
  const lvl1Set = new Set(legal.filter((s) => s.level === 1).map((s) => s.id));
  if (selectedSpells.some((id) => !lvl1Set.has(id))) {
    return { valid: false, reason: "Spell list includes spells above level 1." };
  }

  return { valid: true };
}
