/**
 * Midnight Misfits combat engine — barrel export.
 *
 * Renderer integration sketch (Phase 3, Phaser 3):
 *
 *   import encounterRaw from "@/content/encounters/battle_01_weeping_woods_grid.json";
 *   import {
 *     validateEncounter,
 *     buildOccupancyMap,
 *     rollInitiativeOrder,
 *     cellsWithinFt,
 *     isTargetInRange,
 *   } from "@/lib/combat";
 *
 *   const enc = validateEncounter(encounterRaw);
 *   const occ = buildOccupancyMap(enc);
 *   const order = rollInitiativeOrder(enc);
 *   enc.combat_state_manager.turn_order = order.map((o) => o.id);
 *   enc.combat_state_manager.current_turn = order[0].id;
 *
 *   // On hover, highlight reachable cells for the active combatant:
 *   const active = ...find by id...;
 *   const reachable = reachableCellsWithinFt(active.position, active.stats.movement_speed, {
 *     bounds: { columns: enc.environment.grid_settings.columns, rows: enc.environment.grid_settings.rows },
 *     passability: { terrainBlocked: occ.blocked, unitBlocked: enemyCells },
 *     excludeOrigin: true,
 *   });
 *
 *   // On click-to-attack:
 *   if (isTargetInRange(active, target, action)) { ...resolve attack roll... }
 */

export * from "./types";
export * from "./distance";
export * from "./encounter";
export * from "./los";
export * from "./targeting";
export * from "./pathfinding";
export * from "./tactical-types";
export * from "./action-economy";
export * from "./class-skills";
