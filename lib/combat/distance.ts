/**
 * Pure distance / range / movement helpers for the tactical grid engine.
 *
 * Uses D&D 5e standard movement (Chebyshev / king's-move distance) where a
 * diagonal step costs the same as an orthogonal step. All functions are
 * pure and deterministic; no global state, no Math.random.
 */

import {
  FEET_PER_CELL,
  type Combatant,
  type CombatAction,
  type Coordinate,
  type UnitSize,
} from "./types";

/**
 * Parse a "WxH" size string into width/height. Defaults to 1x1 for any
 * unparseable input so a malformed encounter doesn't crash the renderer.
 */
export function parseSize(size: UnitSize): { width: number; height: number } {
  const m = /^(\d+)x(\d+)$/i.exec(String(size).trim());
  if (!m) return { width: 1, height: 1 };
  return { width: Number(m[1]), height: Number(m[2]) };
}

/**
 * D&D 5e standard distance: Chebyshev measured in feet. Operates on
 * cell-corner positions for 1x1 units; for multi-cell units, use
 * `closestDistanceFt`, which dispatches over all occupied cells.
 *
 *   const d = calculateDistanceFt({x:2,y:7}, {x:15,y:7});  // 65 ft
 */
export function calculateDistanceFt(
  pos1: Coordinate,
  pos2: Coordinate,
): number {
  const dx = Math.abs(pos1.x - pos2.x);
  const dy = Math.abs(pos1.y - pos2.y);
  return Math.max(dx, dy) * FEET_PER_CELL;
}

/** Stable string key for a cell, useful in Sets/Maps. */
export function cellKey(c: Coordinate): string {
  return `${c.x},${c.y}`;
}

/**
 * Returns every grid cell occupied by a unit at the given position with
 * the given size. The cell at `position` is the top-left corner.
 */
export function getOccupiedCells(
  position: Coordinate,
  size: UnitSize,
): Coordinate[] {
  const { width, height } = parseSize(size);
  const cells: Coordinate[] = [];
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      cells.push({ x: position.x + dx, y: position.y + dy });
    }
  }
  return cells;
}

interface Sized {
  position: Coordinate;
  size?: UnitSize;
}

/**
 * The smallest distance in feet between any cell of `a` and any cell of
 * `b`. Required for melee adjacency and range checks against larger
 * creatures (e.g. a 2x1 cart). Falls back to the simple Chebyshev case
 * when both units are 1x1.
 */
export function closestDistanceFt(a: Sized, b: Sized): number {
  const cellsA = getOccupiedCells(a.position, a.size ?? "1x1");
  const cellsB = getOccupiedCells(b.position, b.size ?? "1x1");
  let min = Infinity;
  for (const ca of cellsA) {
    for (const cb of cellsB) {
      const d = calculateDistanceFt(ca, cb);
      if (d < min) min = d;
      if (min === 0) return 0;
    }
  }
  return min;
}

/**
 * Validate that a movement destination is within a combatant's speed
 * budget. This is the *budget* check only — pathfinding (avoiding walls
 * and other combatants) is a separate concern handled by the renderer
 * via `cellsWithinFt({ blocked })`.
 */
export function canMoveToTarget(
  combatant: Combatant,
  targetPos: Coordinate,
): boolean {
  return (
    calculateDistanceFt(combatant.position, targetPos) <=
    combatant.stats.movement_speed
  );
}

/**
 * Validate that a target is within an action's range, using closest-cell
 * distance so multi-cell creatures interact correctly.
 */
export function isTargetInRange(
  attacker: Combatant,
  target: Combatant,
  action: Pick<CombatAction, "range_ft">,
): boolean {
  return closestDistanceFt(attacker, target) <= action.range_ft;
}

export interface CellsWithinOptions {
  /** Clamp to grid boundaries. */
  bounds?: { columns: number; rows: number };
  /** Exclude cells in this set (e.g. obstacles or other combatants). */
  blocked?: Set<string>;
  /** When true, the origin cell itself is not returned. */
  excludeOrigin?: boolean;
}

/**
 * Enumerate every cell within `distanceFt` of `origin`, respecting
 * optional grid bounds and a blocked-cell set. Used by the renderer to
 * highlight reachable cells (movement) and threatened cells (range).
 */
export function cellsWithinFt(
  origin: Coordinate,
  distanceFt: number,
  opts: CellsWithinOptions = {},
): Coordinate[] {
  const radius = Math.floor(distanceFt / FEET_PER_CELL);
  const out: Coordinate[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (opts.excludeOrigin && dx === 0 && dy === 0) continue;
      const c: Coordinate = { x: origin.x + dx, y: origin.y + dy };
      if (
        opts.bounds &&
        (c.x < 0 ||
          c.y < 0 ||
          c.x >= opts.bounds.columns ||
          c.y >= opts.bounds.rows)
      ) {
        continue;
      }
      if (opts.blocked && opts.blocked.has(cellKey(c))) continue;
      out.push(c);
    }
  }
  return out;
}
