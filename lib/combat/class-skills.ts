import type { TacticalAction } from "./tactical-types";

/** Combat-oriented class features usable as main actions in tactical mode. */
const CLASS_COMBAT_SKILLS: Record<string, TacticalAction[]> = {
  barbarian: [
    {
      id: "reckless-attack",
      label: "Reckless Attack",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Advantage trade",
      atkBonus: 4,
    },
  ],
  fighter: [
    {
      id: "second-wind",
      label: "Second Wind",
      category: "skill",
      rangeFt: 0,
      attackType: "support",
      meta: "Self · Bonus HP (tutorial: melee strike)",
      atkBonus: 4,
    },
  ],
  rogue: [
    {
      id: "sneak-attack",
      label: "Sneak Attack",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Extra precision damage",
      atkBonus: 5,
    },
  ],
  ranger: [
    {
      id: "hunters-mark",
      label: "Hunter's Mark",
      category: "skill",
      rangeFt: 90,
      attackType: "ranged_attack",
      meta: "Ranged · 90 ft · Marked target",
      atkBonus: 4,
    },
  ],
  paladin: [
    {
      id: "divine-smite",
      label: "Divine Smite",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Radiant burst",
      atkBonus: 5,
    },
  ],
  monk: [
    {
      id: "flurry-of-blows",
      label: "Flurry of Blows",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Two unarmed strikes",
      atkBonus: 4,
    },
  ],
  bard: [
    {
      id: "vicious-mockery",
      label: "Vicious Mockery",
      category: "skill",
      rangeFt: 60,
      attackType: "spell_attack",
      meta: "Ranged · 60 ft · Psychic jeer",
      atkBonus: 5,
    },
  ],
  cleric: [
    {
      id: "channel-divinity",
      label: "Channel Divinity",
      category: "skill",
      rangeFt: 30,
      attackType: "save_attack",
      meta: "Ranged · 30 ft · Sacred reprisal",
      atkBonus: 5,
    },
  ],
  warlock: [
    {
      id: "eldritch-blast",
      label: "Eldritch Blast",
      category: "skill",
      rangeFt: 120,
      attackType: "spell_attack",
      meta: "Ranged · 120 ft · Force beam",
      atkBonus: 5,
    },
  ],
  sorcerer: [
    {
      id: "metamagic-quicken",
      label: "Quickened Spell",
      category: "skill",
      rangeFt: 60,
      attackType: "spell_attack",
      meta: "Ranged · 60 ft · Sudden arcana",
      atkBonus: 5,
    },
  ],
  wizard: [
    {
      id: "arcane-recovery",
      label: "Arcane Burst",
      category: "skill",
      rangeFt: 60,
      attackType: "spell_attack",
      meta: "Ranged · 60 ft · Focused blast",
      atkBonus: 5,
    },
  ],
  druid: [
    {
      id: "wild-shape",
      label: "Primal Strike",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Beast form attack",
      atkBonus: 4,
    },
  ],
};

export function getClassCombatSkills(classId: string | null | undefined): TacticalAction[] {
  if (!classId) return [];
  const key = classId.toLowerCase().replace(/-.*$/, "");
  return CLASS_COMBAT_SKILLS[key] ?? CLASS_COMBAT_SKILLS[classId] ?? [
    {
      id: "class-maneuver",
      label: "Class Maneuver",
      category: "skill",
      rangeFt: 5,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Trained combat technique",
      atkBonus: 4,
    },
  ];
}
