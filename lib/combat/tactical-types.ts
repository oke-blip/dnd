import type { ActionType } from "./types";

export type ActionCategory = "strike" | "skill" | "cantrip" | "spell";

export interface TacticalAction {
  id: string;
  label: string;
  category: ActionCategory;
  rangeFt: number;
  attackType: ActionType;
  meta: string;
  atkBonus?: number;
  disabled?: boolean;
  disabledReason?: string;
  usesSlot?: boolean;
}

export type TurnMode = "choose" | "move" | "action-hub" | "action-pick" | "target";

export type ActionHub = "strike" | "skills" | "cantrips" | "spells" | null;
