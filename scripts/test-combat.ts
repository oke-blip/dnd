/**
 * Sanity assertions for the grid-based combat engine.
 *
 * Run with: npx tsx scripts/test-combat.ts
 *
 * Covers the exact example from the dev-handoff spec ("Distance to enemy:
 * 65 ft") plus multi-cell, bounds, and encounter-loader cases.
 */

import {
  calculateDistanceFt,
  closestDistanceFt,
  canMoveToTarget,
  isTargetInRange,
  parseSize,
  getOccupiedCells,
  cellsWithinFt,
  cellKey,
} from "../lib/combat/distance";
import {
  movementCostFt,
  reachableCellsWithinFt,
} from "../lib/combat/pathfinding";
import {
  buildOccupancyMap,
  rollInitiativeOrder,
  validateEncounter,
} from "../lib/combat/encounter";
import type { Combatant } from "../lib/combat/types";
import encounterRaw from "../content/encounters/battle_01_weeping_woods_grid.json" with { type: "json" };

let failures = 0;

function assert(cond: boolean, msg: string) {
  if (cond) {
    console.log("  \u2713 " + msg);
  } else {
    failures++;
    console.log("  \u2717 " + msg);
  }
}

// -- 1. Chebyshev distance ---------------------------------------------------
console.log("== calculateDistanceFt (Chebyshev) ==");
assert(
  calculateDistanceFt({ x: 2, y: 7 }, { x: 15, y: 7 }) === 65,
  "spec example: (2,7) -> (15,7) = 13 cells = 65 ft",
);
assert(
  calculateDistanceFt({ x: 0, y: 0 }, { x: 3, y: 3 }) === 15,
  "pure diagonal: 3 cells = 15 ft (diagonal == orthogonal)",
);
assert(
  calculateDistanceFt({ x: 0, y: 0 }, { x: 5, y: 3 }) === 25,
  "mixed: max(5,3) = 5 cells = 25 ft",
);
assert(
  calculateDistanceFt({ x: 4, y: 4 }, { x: 4, y: 4 }) === 0,
  "same cell = 0 ft",
);

// -- 2. parseSize + occupied cells ------------------------------------------
console.log("\n== parseSize / getOccupiedCells ==");
assert(parseSize("1x1").width === 1, "parse 1x1 width");
assert(parseSize("2x3").height === 3, "parse 2x3 height");
assert(parseSize("garbage").width === 1, "garbage size falls back to 1x1");

const cart = getOccupiedCells({ x: 10, y: 8 }, "2x1");
assert(cart.length === 2, "2x1 unit occupies 2 cells");
assert(
  cart.some((c) => c.x === 10 && c.y === 8) &&
    cart.some((c) => c.x === 11 && c.y === 8),
  "2x1 cart at (10,8) covers (10,8) and (11,8)",
);

// -- 3. Multi-cell closest distance -----------------------------------------
console.log("\n== closestDistanceFt (multi-cell aware) ==");
const player = { position: { x: 2, y: 7 }, size: "1x1" as const };
const cart2x1 = { position: { x: 10, y: 8 }, size: "2x1" as const };
// Closest cell of cart is (10,8); from player (2,7): max(8,1) = 8 cells = 40 ft.
assert(
  closestDistanceFt(player, cart2x1) === 40,
  "1x1 player to 2x1 cart closest = 40 ft",
);
assert(
  closestDistanceFt(
    { position: { x: 0, y: 0 }, size: "1x1" },
    { position: { x: 0, y: 0 }, size: "1x1" },
  ) === 0,
  "overlapping units = 0 ft",
);

// -- 4. Movement and range validation ----------------------------------------
console.log("\n== canMoveToTarget / isTargetInRange ==");
const hero: Combatant = {
  id: "hero",
  name: "Hero",
  sprite_data: "",
  position: { x: 2, y: 7 },
  size: "1x1",
  stats: { hp: 24, max_hp: 24, ac: 14, movement_speed: 30, initiative_bonus: 2 },
};
assert(
  canMoveToTarget(hero, { x: 8, y: 7 }) === true,
  "30 ft speed allows moving 6 cells (30 ft)",
);
assert(
  canMoveToTarget(hero, { x: 9, y: 7 }) === false,
  "30 ft speed does NOT allow moving 7 cells (35 ft)",
);
assert(
  canMoveToTarget(hero, { x: 8, y: 13 }) === true,
  "30 ft speed allows a (6,6) diagonal move = 30 ft (Chebyshev)",
);

const skel: Combatant = {
  id: "skel",
  name: "Skeleton",
  sprite_data: "",
  position: { x: 15, y: 7 },
  size: "1x1",
  stats: { hp: 13, max_hp: 13, ac: 13, movement_speed: 30, initiative_bonus: 2 },
};
assert(
  isTargetInRange(skel, hero, { range_ft: 5 }) === false,
  "5 ft melee NOT in range across the map (65 ft)",
);
assert(
  isTargetInRange(skel, hero, { range_ft: 65 }) === true,
  "65 ft ranged IS in range (exactly the distance)",
);
assert(
  isTargetInRange(skel, hero, { range_ft: 60 }) === false,
  "60 ft ranged just OUT of range",
);

// -- 5. cellsWithinFt with bounds + blocked ---------------------------------
console.log("\n== cellsWithinFt ==");
const cornerCells = cellsWithinFt(
  { x: 0, y: 0 },
  10,
  { bounds: { columns: 20, rows: 15 }, excludeOrigin: true },
);
// 10 ft = 2 cells radius. Origin (0,0) — valid neighbors lie in x:[0..2], y:[0..2],
// minus origin itself = 9 - 1 = 8 cells.
assert(cornerCells.length === 8, "10 ft radius from corner with bounds = 8 cells");

const blocked = new Set<string>([cellKey({ x: 1, y: 0 })]);
const blockedCells = cellsWithinFt(
  { x: 0, y: 0 },
  5,
  {
    bounds: { columns: 20, rows: 15 },
    blocked,
    excludeOrigin: true,
  },
);
// 5 ft = 1 cell radius. Origin (0,0) — neighbors at x:[0..1], y:[0..1], minus origin (1 cell)
// = 4 - 1 = 3, then minus the blocked (1,0) = 2.
assert(
  blockedCells.length === 2,
  "5 ft radius from corner with one blocked neighbor = 2 cells",
);

// -- 5b. Pathfinding around unit blocks --------------------------------------
console.log("\n== reachableCellsWithinFt (pathfinding) ==");
const enemyCell = new Set<string>([cellKey({ x: 6, y: 5 })]);
const playerStart = { x: 10, y: 5 };
const passability = {
  terrainBlocked: new Set<string>(),
  unitBlocked: enemyCell,
};
const reachable = reachableCellsWithinFt(playerStart, 30, {
  bounds: { columns: 18, rows: 12 },
  passability,
  excludeOrigin: true,
});
assert(
  !reachable.some((c) => c.x === 6 && c.y === 5),
  "enemy-occupied cell is not reachable",
);
assert(
  movementCostFt(playerStart, { x: 6, y: 5 }, 30, {
    bounds: { columns: 18, rows: 12 },
    passability,
  }) === null,
  "cannot path onto enemy cell",
);
assert(
  movementCostFt(playerStart, { x: 7, y: 5 }, 30, {
    bounds: { columns: 18, rows: 12 },
    passability,
  }) === 15,
  "adjacent tile east of enemy costs 15 ft (3 steps)",
);
assert(
  movementCostFt(playerStart, { x: 5, y: 5 }, 30, {
    bounds: { columns: 18, rows: 12 },
    passability,
  }) === 25,
  "tile west of enemy routes around ghoul in 5 steps (25 ft), not through its cell",
);
assert(
  movementCostFt(playerStart, { x: 5, y: 5 }, 20, {
    bounds: { columns: 18, rows: 12 },
    passability,
  }) === null,
  "20 ft budget cannot reach tile behind enemy when routing around",
);

// -- 6. Encounter loader + occupancy map ------------------------------------
console.log("\n== validateEncounter + buildOccupancyMap ==");
const enc = validateEncounter(encounterRaw);
assert(
  enc.encounter_id === "battle_01_weeping_woods_grid",
  "sample encounter loads with correct id",
);
const occ = buildOccupancyMap(enc);
assert(
  occ.blocked.has("10,8") && occ.blocked.has("11,8"),
  "full-cover 2x1 cart blocks (10,8) and (11,8)",
);
assert(
  !occ.blocked.has("5,7") && occ.cover_partial.has("5,7"),
  "half-cover rock is traversable but flagged as partial cover",
);
assert(
  occ.blocked.has("2,7") && occ.blocked.has("15,7"),
  "combatants block their own cells",
);
assert(
  occ.combatants.get("2,7")?.id === "player_01",
  "occupancy.combatants maps cell -> combatant",
);

// -- 7. Initiative ordering --------------------------------------------------
console.log("\n== rollInitiativeOrder ==");
// Deterministic rng so the test is repeatable.
let seq = [0.9, 0.1]; // hero rolls 19, skeleton rolls 3 (1-based d20)
let i = 0;
const fixedRng = () => seq[i++ % seq.length];
const order = rollInitiativeOrder(enc, fixedRng);
assert(order.length === 2, "initiative order contains both combatants");
assert(order[0].id === "player_01", "higher roll goes first (player_01)");
assert(order[1].id === "enemy_01", "lower roll goes second (enemy_01)");

// Reverse the rolls and re-test tie-break / ordering integrity.
seq = [0.1, 0.9];
i = 0;
const order2 = rollInitiativeOrder(enc, fixedRng);
assert(order2[0].id === "enemy_01", "swapping rolls swaps order");

// -- 8. Range against the live encounter ------------------------------------
console.log("\n== live encounter range checks ==");
const live = {
  hero: enc.combatants.party[0],
  skel: enc.combatants.enemies[0],
  rustySword: enc.combatants.enemies[0].actions![0],
};
assert(
  closestDistanceFt(live.hero, live.skel) === 65,
  "live hero->skeleton distance = 65 ft (matches spec comment)",
);
assert(
  isTargetInRange(live.skel, live.hero, live.rustySword) === false,
  "skeleton's Rusty Sword (5 ft melee) can't reach hero from 65 ft away",
);

// -- Summary ----------------------------------------------------------------
console.log("");
if (failures === 0) {
  console.log(`\u2713 All combat-engine assertions passed.`);
  process.exit(0);
} else {
  console.error(`\u2717 ${failures} assertion(s) failed.`);
  process.exit(1);
}
