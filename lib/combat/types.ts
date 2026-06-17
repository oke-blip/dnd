/**
 * Midnight Misfits — Grid-Based Combat Engine
 *
 * Type definitions matching the encounter JSON schema. snake_case is used
 * throughout so the types map 1:1 with `content/encounters/*.json` and can
 * be JSON-parsed straight into these shapes without field remapping.
 */

export interface Coordinate {
  x: number;
  y: number;
}

/** A "WxH" string. Sizes are measured in grid cells, not feet. */
export type UnitSize = `${number}x${number}` | string;

export type CoverType = "none" | "half" | "three_quarters" | "full";

export type Perspective = "2D_top_down" | string;

export interface GridSettings {
  cell_size_px: number;
  columns: number;
  rows: number;
  /** Human-readable scale, e.g. "1 cell = 5 ft". */
  scale: string;
}

export interface Obstacle {
  id: string;
  position: Coordinate;
  size: UnitSize;
  cover_type: CoverType;
}

export interface Environment {
  background_image: string;
  bgm: string;
  perspective: Perspective;
  grid_settings: GridSettings;
  obstacles: Obstacle[];
}

export interface CombatantStats {
  hp: number;
  max_hp: number;
  ac: number;
  /** Movement speed in feet per turn. 1 grid cell = 5 ft. */
  movement_speed: number;
  initiative_bonus: number;
}

export type DamageType =
  | "slashing"
  | "piercing"
  | "bludgeoning"
  | "fire"
  | "cold"
  | "lightning"
  | "thunder"
  | "acid"
  | "poison"
  | "necrotic"
  | "radiant"
  | "psychic"
  | "force"
  | string;

export type ActionType =
  | "melee_attack"
  | "ranged_attack"
  | "spell_attack"
  | "save_attack"
  | "support"
  | string;

export interface CombatAction {
  action_name: string;
  type: ActionType;
  /** Range in feet from any of the attacker's occupied cells. */
  range_ft: number;
  hit_bonus: number;
  /** Dice expression, e.g. "1d6" or "2d8+1d4". */
  damage_dice: string;
  damage_modifier: number;
  damage_type: DamageType;
}

export interface Combatant {
  id: string;
  name: string;
  /** Path to a sprite descriptor — resolved by the renderer. */
  sprite_data: string;
  position: Coordinate;
  size: UnitSize;
  stats: CombatantStats;
  actions?: CombatAction[];
}

export interface CombatStateManager {
  /** Ordered list of combatant ids — populated by rollInitiativeOrder(). */
  turn_order: string[];
  /** Combatant id whose turn is currently active, or null pre-combat. */
  current_turn: string | null;
  /** UI mode hint for the renderer (e.g. "fixed_footer_tactical_panel"). */
  ui_layout: string;
}

export interface Encounter {
  encounter_id: string;
  type: "tactical_combat" | string;
  environment: Environment;
  combatants: {
    party: Combatant[];
    enemies: Combatant[];
  };
  combat_state_manager: CombatStateManager;
}

/** Single canonical conversion factor: 1 grid cell = 5 D&D feet. */
export const FEET_PER_CELL = 5;
