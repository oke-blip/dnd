import { cellKey } from "./distance";
import { FEET_PER_CELL, type Coordinate } from "./types";

const NEIGHBOR_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

/**
 * Describes which cells block standard movement.
 * Future abilities can set `passableOverride` to ignore blocks (e.g. teleport).
 */
export interface MovementPassability {
  /** Hard terrain — walls, full-cover obstacles. */
  terrainBlocked: ReadonlySet<string>;
  /** Occupied enemy (or ally) cells — impassable for normal movement. */
  unitBlocked?: ReadonlySet<string>;
  /** Cells that may be entered despite terrain/unit blocks (phasing, teleport). */
  passableOverride?: ReadonlySet<string>;
}

export interface ReachableCellsOptions {
  bounds?: { columns: number; rows: number };
  passability?: MovementPassability;
  /** @deprecated Prefer `passability.terrainBlocked` + `passability.unitBlocked`. */
  blocked?: ReadonlySet<string>;
  excludeOrigin?: boolean;
}

export interface ReachableCell extends Coordinate {
  costFt: number;
}

function isMovementBlocked(
  key: string,
  passability: MovementPassability | undefined,
  legacyBlocked: ReadonlySet<string> | undefined,
): boolean {
  if (passability?.passableOverride?.has(key)) return false;
  if (passability?.terrainBlocked.has(key)) return true;
  if (passability?.unitBlocked?.has(key)) return true;
  if (legacyBlocked?.has(key)) return true;
  return false;
}

function inBounds(
  c: Coordinate,
  bounds: { columns: number; rows: number } | undefined,
): boolean {
  if (!bounds) return true;
  return c.x >= 0 && c.y >= 0 && c.x < bounds.columns && c.y < bounds.rows;
}

/**
 * BFS flood-fill for king's-move grid movement. Each step costs 5 ft.
 * Blocked cells cannot be entered or traversed — paths must route around them.
 */
export function reachableCellsWithinFt(
  origin: Coordinate,
  movementFt: number,
  opts: ReachableCellsOptions = {},
): ReachableCell[] {
  const maxSteps = Math.floor(movementFt / FEET_PER_CELL);
  if (maxSteps <= 0) return [];

  const passability = opts.passability;
  const legacyBlocked = opts.blocked;
  const originKey = cellKey(origin);

  const bestSteps = new Map<string, number>();
  bestSteps.set(originKey, 0);

  const queue: Array<{ cell: Coordinate; steps: number }> = [
    { cell: origin, steps: 0 },
  ];
  const out: ReachableCell[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.steps >= maxSteps) continue;

    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const next: Coordinate = {
        x: current.cell.x + dx,
        y: current.cell.y + dy,
      };
      if (!inBounds(next, opts.bounds)) continue;

      const key = cellKey(next);
      if (isMovementBlocked(key, passability, legacyBlocked)) continue;

      const nextSteps = current.steps + 1;
      if (nextSteps > maxSteps) continue;

      const prev = bestSteps.get(key);
      if (prev !== undefined && prev <= nextSteps) continue;

      bestSteps.set(key, nextSteps);
      queue.push({ cell: next, steps: nextSteps });

      if (!(opts.excludeOrigin && key === originKey)) {
        out.push({ x: next.x, y: next.y, costFt: nextSteps * FEET_PER_CELL });
      }
    }
  }

  return out;
}

/** Path movement cost in feet, or null if the destination is unreachable. */
export function movementCostFt(
  origin: Coordinate,
  destination: Coordinate,
  movementFt: number,
  opts: ReachableCellsOptions = {},
): number | null {
  if (origin.x === destination.x && origin.y === destination.y) return 0;

  const reachable = reachableCellsWithinFt(origin, movementFt, opts);
  const found = reachable.find(
    (c) => c.x === destination.x && c.y === destination.y,
  );
  return found?.costFt ?? null;
}

export function reachableCellKeys(
  origin: Coordinate,
  movementFt: number,
  opts: ReachableCellsOptions = {},
): Set<string> {
  return new Set(reachableCellsWithinFt(origin, movementFt, opts).map(cellKey));
}
