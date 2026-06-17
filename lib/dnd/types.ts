export type Ability = "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";

export const ABILITIES: readonly Ability[] = [
  "STR",
  "DEX",
  "CON",
  "INT",
  "WIS",
  "CHA",
] as const;

export const ABILITY_LABELS: Record<Ability, string> = {
  STR: "Strength",
  DEX: "Dexterity",
  CON: "Constitution",
  INT: "Intelligence",
  WIS: "Wisdom",
  CHA: "Charisma",
};

export type AbilityScores = Record<Ability, number>;

export type RacialAsiMode = "fixed" | "flexible-2024" | "pick-two-one";

export interface Race {
  id: string;
  name: string;
  tier: "starter" | "variant";
  tagline: string;
  lore: string;
  traits: string[];
  specialPower: string;
  abilityBonuses: Partial<AbilityScores>;
  /** How racial ASI is applied — fixed from compendium or player-chosen. */
  asiMode: RacialAsiMode;
  speed: number;
  preferredPortrait?: string;
}

export type ItemCategory = "weapon" | "item" | "medicine";
export type SlotCost = 1 | 2 | 3 | 4;

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  slotCost: SlotCost;
  description: string;
}

export type HitDie = 6 | 8 | 10 | 12;

export interface CharacterClass {
  id: string;
  name: string;
  tier?: "starter" | "variant";
  tagline: string;
  description: string;
  hitDie: HitDie;
  primaryAbility: Ability[];
  savingThrows: Ability[];
  abilityBonuses: Partial<AbilityScores>;
  /** How many skill proficiencies the player picks from `proficiencies.skills`. */
  skillPickCount: number;
  proficiencies: {
    armor: string[];
    weapons: string[];
    skills: string[];
  };
  startingFeatures: string[];
  startingKit: string[];
}

export interface Background {
  id: string;
  name: string;
  tier?: "starter" | "variant";
  description: string;
  feature: string;
  proficiencies: string[];
  startingKit: string[];
  abilityBonuses?: Partial<AbilityScores>;
}

export interface SpellDefinition {
  id: string;
  name: string;
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  school: string;
  classes: string[];
  description: string;
}

export interface Character {
  id: string;
  slot: 1 | 2 | 3;
  name: string;
  raceId: string;
  classId: string;
  backgroundId: string;
  level: 1;
  abilities: AbilityScores;
  skillProficiencies?: string[];
  cantripIds?: string[];
  spellIds?: string[];
  inventory: string[];
  portraitUrl: string;
  portraitPrompt: string;
  createdAt: string;
  campaignProgress?: {
    module: string;
    checkpoint: string;
  };
}

export const BASE_ABILITY_SCORES: AbilityScores = {
  STR: 10,
  DEX: 10,
  CON: 10,
  INT: 10,
  WIS: 10,
  CHA: 10,
};

export const INVENTORY_LIMIT = 10;
