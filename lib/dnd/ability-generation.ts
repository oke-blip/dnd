import {
  ABILITIES,
  type Ability,
  type AbilityScores,
} from "./types";

/** PHB standard array — assign each value to one ability before racial bonuses. */
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;

export const POINT_BUY_BUDGET = 27;
export const POINT_BUY_MIN = 8;
export const POINT_BUY_MAX = 15;

/** Official 5e point-buy costs (score before racial bonuses). */
export const POINT_BUY_COSTS: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

export type AbilityMethod = "standard-array" | "point-buy";

export interface AbilityAssignmentValidation {
  valid: boolean;
  reason?: string;
}

export function pointBuyCost(score: number): number {
  return POINT_BUY_COSTS[score] ?? 0;
}

export function pointBuyTotal(scores: AbilityScores): number {
  return ABILITIES.reduce((sum, a) => sum + pointBuyCost(scores[a]), 0);
}

export function defaultPointBuyScores(): AbilityScores {
  return {
    STR: POINT_BUY_MIN,
    DEX: POINT_BUY_MIN,
    CON: POINT_BUY_MIN,
    INT: POINT_BUY_MIN,
    WIS: POINT_BUY_MIN,
    CHA: POINT_BUY_MIN,
  };
}

export function unassignedStandardArrayValues(
  assigned: Partial<AbilityScores>,
): number[] {
  const used = ABILITIES.map((a) => assigned[a]).filter(
    (v): v is number => typeof v === "number",
  );
  const pool: number[] = [...STANDARD_ARRAY];
  for (const value of used) {
    const idx = pool.indexOf(value);
    if (idx >= 0) pool.splice(idx, 1);
  }
  return pool.sort((a, b) => b - a);
}

export function validateStandardArray(
  assigned: Partial<AbilityScores>,
): AbilityAssignmentValidation {
  const values = ABILITIES.map((a) => assigned[a]);
  if (values.some((v) => typeof v !== "number")) {
    return { valid: false, reason: "Assign every ability score from the array." };
  }

  const sortedAssigned = [...values].sort((a, b) => (b as number) - (a as number));
  const sortedTarget = [...STANDARD_ARRAY].sort((a, b) => b - a);
  const matches = sortedAssigned.every((v, i) => v === sortedTarget[i]);
  if (!matches) {
    return {
      valid: false,
      reason: "Use each standard-array value exactly once.",
    };
  }
  return { valid: true };
}

export function validatePointBuy(scores: AbilityScores): AbilityAssignmentValidation {
  for (const a of ABILITIES) {
    const score = scores[a];
    if (score < POINT_BUY_MIN || score > POINT_BUY_MAX) {
      return {
        valid: false,
        reason: `Scores must stay between ${POINT_BUY_MIN} and ${POINT_BUY_MAX} before racial bonuses.`,
      };
    }
  }
  const spent = pointBuyTotal(scores);
  if (spent > POINT_BUY_BUDGET) {
    return {
      valid: false,
      reason: `Point buy exceeds ${POINT_BUY_BUDGET} points (${spent} spent).`,
    };
  }
  return { valid: true };
}

export function validateAbilityAssignment(
  method: AbilityMethod,
  baseScores: Partial<AbilityScores> | AbilityScores,
): AbilityAssignmentValidation {
  if (method === "standard-array") {
    return validateStandardArray(baseScores);
  }
  const complete = ABILITIES.every(
    (a) => typeof (baseScores as AbilityScores)[a] === "number",
  );
  if (!complete) {
    return { valid: false, reason: "Set all six ability scores." };
  }
  return validatePointBuy(baseScores as AbilityScores);
}

export function canIncreasePointBuy(
  scores: AbilityScores,
  ability: Ability,
): boolean {
  const next = scores[ability] + 1;
  if (next > POINT_BUY_MAX) return false;
  const candidate = { ...scores, [ability]: next };
  return pointBuyTotal(candidate) <= POINT_BUY_BUDGET;
}

export function canDecreasePointBuy(
  scores: AbilityScores,
  ability: Ability,
): boolean {
  return scores[ability] > POINT_BUY_MIN;
}
