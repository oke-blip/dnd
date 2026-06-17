import { getItem } from "@/lib/dnd/items";
import { getSpellById } from "@/lib/dnd/spells";
import type { Character } from "@/lib/dnd/types";
import { getClassCombatSkills } from "./class-skills";
import {
  DEFAULT_RANGED_FT,
  MELEE_RANGE_FT,
  parseSpellRangeFt,
} from "./targeting";
import type { ActionType } from "./types";
import type { ActionCategory, TacticalAction } from "./tactical-types";

export type { ActionCategory, TacticalAction, TurnMode, ActionHub } from "./tactical-types";

export function buildStrikeActions(character?: Character): TacticalAction[] {
  const weapons = (character?.inventory ?? [])
    .map((id) => getItem(id))
    .filter((item) => item?.category === "weapon");
  return [
    {
      id: "unarmed",
      label: "Unarmed Strike",
      category: "strike",
      rangeFt: MELEE_RANGE_FT,
      attackType: "melee_attack",
      meta: "Melee · 5 ft · Action",
      atkBonus: 4,
    },
    ...weapons.map((w) => ({
      id: w!.id,
      label: w!.name,
      category: "strike" as const,
      rangeFt: MELEE_RANGE_FT,
      attackType: "melee_attack" as const,
      meta: "Melee · 5 ft · Action",
      atkBonus: 4,
    })),
  ];
}

export function buildCantripActions(cantripIds: string[]): TacticalAction[] {
  return cantripIds
    .map((id) => getSpellById(id))
    .filter((s): s is NonNullable<ReturnType<typeof getSpellById>> => !!s)
    .map((s) => ({
      id: s.id,
      label: s.name,
      category: "cantrip" as const,
      rangeFt: parseSpellRangeFt(s.description, s.level),
      attackType: "spell_attack" as const,
      meta: `${s.school} · ${parseSpellRangeFt(s.description, s.level)} ft · Cantrip`,
      atkBonus: 5,
    }));
}

export function buildSpellActions(
  spellIds: string[],
  spellSlotsLeft: number,
): TacticalAction[] {
  const canCast = spellSlotsLeft > 0;
  return spellIds
    .map((id) => getSpellById(id))
    .filter((s): s is NonNullable<ReturnType<typeof getSpellById>> => !!s)
    .map((s) => {
      const rangeFt = parseSpellRangeFt(s.description, s.level);
      return {
        id: s.id,
        label: s.name,
        category: "spell" as const,
        rangeFt,
        attackType: "spell_attack" as const,
        meta: canCast
          ? `${s.school} · ${rangeFt} ft · L1 slot`
          : "No slots remaining",
        atkBonus: 6,
        usesSlot: true,
        disabled: !canCast,
        disabledReason: "No spell slots remaining",
      };
    });
}

export function buildSkillActions(classId: string | null | undefined): TacticalAction[] {
  return getClassCombatSkills(classId);
}

export function actionKindFromTactical(
  action: TacticalAction,
): "attack" | "cantrip" | "spell" | "skill" {
  if (action.category === "strike") return "attack";
  if (action.category === "cantrip") return "cantrip";
  if (action.category === "spell") return "spell";
  return "skill";
}

export function defaultRangedRangeFt(attackType: ActionType): number {
  if (attackType === "melee_attack") return MELEE_RANGE_FT;
  if (attackType === "ranged_attack") return DEFAULT_RANGED_FT;
  return DEFAULT_RANGED_FT;
}
