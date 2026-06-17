import { calculateDistanceFt, cellKey, cellsWithinFt } from "./distance";
import { hasLineOfSight } from "./los";
import type { Coordinate } from "./types";

export const MELEE_RANGE_FT = 5;
export const DEFAULT_RANGED_FT = 30;
export const DEFAULT_SPELL_RANGE_FT = 60;

export function distanceFt(a: Coordinate, b: Coordinate): number {
  return calculateDistanceFt(a, b);
}

export function isWithinRangeFt(
  origin: Coordinate,
  target: Coordinate,
  rangeFt: number,
): boolean {
  return distanceFt(origin, target) <= rangeFt;
}

export function canTargetCell(
  origin: Coordinate,
  target: Coordinate,
  rangeFt: number,
  blocked: ReadonlySet<string>,
): boolean {
  if (!isWithinRangeFt(origin, target, rangeFt)) return false;
  return hasLineOfSight(origin, target, blocked);
}

/**
 * Cells that could be selected as a target origin for an action with range + LOS.
 */
export function targetableCellsInRange(
  origin: Coordinate,
  rangeFt: number,
  blocked: ReadonlySet<string>,
  bounds: { columns: number; rows: number },
): Coordinate[] {
  const candidates = cellsWithinFt(origin, rangeFt, {
    bounds,
    excludeOrigin: true,
  });
  return candidates.filter((cell) =>
    canTargetCell(origin, cell, rangeFt, blocked),
  );
}

export function targetableCellKeys(
  origin: Coordinate,
  rangeFt: number,
  blocked: ReadonlySet<string>,
  bounds: { columns: number; rows: number },
): Set<string> {
  return new Set(
    targetableCellsInRange(origin, rangeFt, blocked, bounds).map(cellKey),
  );
}

/** Parse common D&D range phrases from spell text; falls back to default. */
export function parseSpellRangeFt(description: string, level: number): number {
  const lower = description.toLowerCase();
  if (lower.includes("touch")) return MELEE_RANGE_FT;
  if (lower.includes("self")) return 0;
  const ft = /(\d+)\s*foot|(\d+)\s*feet|(\d+)\s*ft\b/.exec(lower);
  if (ft) {
    const n = Number(ft[1] ?? ft[2] ?? ft[3]);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return level === 0 ? DEFAULT_SPELL_RANGE_FT : DEFAULT_SPELL_RANGE_FT;
}
