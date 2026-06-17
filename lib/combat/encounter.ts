/**
 * Encounter loading + runtime helpers.
 *
 * The renderer should call `validateEncounter()` on any JSON read from
 * disk, then use `buildOccupancyMap()` for movement / line-of-sight
 * tests, and `rollInitiativeOrder()` once at combat start.
 */

import { cellKey, getOccupiedCells } from "./distance";
import type { Combatant, Encounter, Obstacle } from "./types";

export interface OccupancyMap {
  /** Cells covered by obstacles, keyed by `${x},${y}`. */
  obstacles: Map<string, Obstacle>;
  /** Cells covered by living combatants. */
  combatants: Map<string, Combatant>;
  /** Union of cells that cannot be entered (full cover + combatants). */
  blocked: Set<string>;
  /** Cells that grant *partial* cover but are still traversable. */
  cover_partial: Set<string>;
}

/**
 * Build a lookup of every cell touched by an obstacle or combatant.
 *
 * Movement rules (D&D 5e simplified):
 *   - `full` cover obstacles BLOCK movement and line of sight.
 *   - `three_quarters` cover is blocked for movement; LOS partial.
 *   - `half` cover does not block movement; the combatant may enter
 *     the cell and gain +2 AC against ranged attacks.
 *   - Other combatants always block their own cells.
 */
export function buildOccupancyMap(encounter: Encounter): OccupancyMap {
  const obstacles = new Map<string, Obstacle>();
  const combatants = new Map<string, Combatant>();
  const blocked = new Set<string>();
  const cover_partial = new Set<string>();

  for (const obs of encounter.environment.obstacles) {
    for (const c of getOccupiedCells(obs.position, obs.size)) {
      const k = cellKey(c);
      obstacles.set(k, obs);
      if (obs.cover_type === "full" || obs.cover_type === "three_quarters") {
        blocked.add(k);
      } else if (obs.cover_type === "half") {
        cover_partial.add(k);
      }
    }
  }

  for (const u of [
    ...encounter.combatants.party,
    ...encounter.combatants.enemies,
  ]) {
    for (const c of getOccupiedCells(u.position, u.size)) {
      const k = cellKey(c);
      combatants.set(k, u);
      blocked.add(k);
    }
  }

  return { obstacles, combatants, blocked, cover_partial };
}

export interface InitiativeEntry {
  id: string;
  total: number;
  d20: number;
  bonus: number;
}

/**
 * Roll a d20 + initiative_bonus for every combatant (party + enemies)
 * and return the canonical turn order. Ties break on initiative bonus,
 * then on insertion order. Accepts an injectable rng so tests can pin
 * the result down to a single sequence.
 */
export function rollInitiativeOrder(
  encounter: Encounter,
  rng: () => number = Math.random,
): InitiativeEntry[] {
  const all = [
    ...encounter.combatants.party,
    ...encounter.combatants.enemies,
  ];
  const rolled = all.map((c, idx) => {
    const d20 = Math.floor(rng() * 20) + 1;
    return {
      id: c.id,
      total: d20 + c.stats.initiative_bonus,
      d20,
      bonus: c.stats.initiative_bonus,
      idx,
    };
  });
  rolled.sort(
    (a, b) => b.total - a.total || b.bonus - a.bonus || a.idx - b.idx,
  );
  return rolled.map(({ id, total, d20, bonus }) => ({
    id,
    total,
    d20,
    bonus,
  }));
}

/**
 * Lightweight runtime validator. Raises a clear error rather than
 * letting malformed JSON leak into the combat scene. This is not a full
 * JSON-schema parser — it catches the most common shape mistakes only.
 */
export function validateEncounter(raw: unknown): Encounter {
  if (!raw || typeof raw !== "object") {
    throw new Error("Encounter must be a non-null object.");
  }
  const e = raw as Encounter;
  if (typeof e.encounter_id !== "string" || !e.encounter_id) {
    throw new Error("Encounter.encounter_id must be a non-empty string.");
  }
  if (!e.environment?.grid_settings) {
    throw new Error("Encounter.environment.grid_settings is required.");
  }
  const g = e.environment.grid_settings;
  if (
    typeof g.cell_size_px !== "number" ||
    typeof g.columns !== "number" ||
    typeof g.rows !== "number"
  ) {
    throw new Error(
      "Encounter.environment.grid_settings must include cell_size_px, columns, rows.",
    );
  }
  if (
    !e.combatants ||
    !Array.isArray(e.combatants.party) ||
    !Array.isArray(e.combatants.enemies)
  ) {
    throw new Error(
      "Encounter.combatants must contain party[] and enemies[] arrays.",
    );
  }
  return e;
}
