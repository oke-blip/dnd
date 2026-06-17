"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  defaultPointBuyScores,
  validateAbilityAssignment,
  type AbilityMethod,
} from "@/lib/dnd/ability-generation";
import { getClass } from "@/lib/dnd/classes";
import {
  validateRacialAsi,
  validateSkillPicks,
  validateSpellSelections,
} from "@/lib/dnd/rules";
import type { AbilityScores } from "@/lib/dnd/types";

export type WizardStep = 1 | 2 | 3 | 4 | 5;
export const TOTAL_STEPS = 5 as const;

export interface WizardDraft {
  slot: 1 | 2 | 3 | null;
  name: string;
  raceId: string | null;
  classId: string | null;
  backgroundId: string | null;
  abilityMethod: AbilityMethod;
  /** Base scores before racial/class/background bonuses. */
  baseScores: Partial<AbilityScores>;
  /** Player-chosen flexible racial ASI (when bloodline requires it). */
  racialAsi: Partial<AbilityScores>;
  skillProficiencies: string[];
  cantripIds: string[];
  spellIds: string[];
  inventory: string[];
  portraitPrompt: string;
  portraitUrl: string | null;
}

interface WizardState {
  draft: WizardDraft;
  setSlot: (slot: 1 | 2 | 3) => void;
  setName: (name: string) => void;
  setRace: (id: string) => void;
  setClass: (id: string) => void;
  setBackground: (id: string) => void;
  setAbilityMethod: (method: AbilityMethod) => void;
  setBaseScores: (scores: Partial<AbilityScores>) => void;
  assignStandardArrayValue: (ability: keyof AbilityScores, value: number | null) => void;
  adjustPointBuy: (ability: keyof AbilityScores, delta: 1 | -1) => void;
  setRacialAsi: (asi: Partial<AbilityScores>) => void;
  toggleSkill: (skill: string) => void;
  toggleCantrip: (spellId: string) => void;
  toggleSpell: (spellId: string) => void;
  clearSkills: () => void;
  toggleInventory: (id: string) => void;
  clearInventory: () => void;
  setPortraitPrompt: (prompt: string) => void;
  setPortraitUrl: (url: string | null) => void;
  reset: (slot?: 1 | 2 | 3) => void;
}

const EMPTY: WizardDraft = {
  slot: null,
  name: "",
  raceId: null,
  classId: null,
  backgroundId: null,
  abilityMethod: "standard-array",
  baseScores: {},
  racialAsi: {},
  skillProficiencies: [],
  cantripIds: [],
  spellIds: [],
  inventory: [],
  portraitPrompt: "",
  portraitUrl: null,
};

export const useWizardStore = create<WizardState>()(
  persist(
    (set, get) => ({
      draft: EMPTY,
      setSlot: (slot) => set({ draft: { ...get().draft, slot } }),
      setName: (name) => set({ draft: { ...get().draft, name } }),
      setRace: (id) =>
        set({ draft: { ...get().draft, raceId: id, racialAsi: {} } }),
      setClass: (id) =>
        set({
          draft: {
            ...get().draft,
            classId: id,
            skillProficiencies: [],
            cantripIds: [],
            spellIds: [],
          },
        }),
      setBackground: (id) => set({ draft: { ...get().draft, backgroundId: id } }),
      setAbilityMethod: (method) =>
        set({
          draft: {
            ...get().draft,
            abilityMethod: method,
            baseScores:
              method === "point-buy" ? defaultPointBuyScores() : {},
          },
        }),
      setBaseScores: (scores) =>
        set({ draft: { ...get().draft, baseScores: scores } }),
      assignStandardArrayValue: (ability, value) => {
        const next = { ...get().draft.baseScores };
        if (value === null) {
          delete next[ability];
        } else {
          next[ability] = value;
        }
        set({ draft: { ...get().draft, baseScores: next } });
      },
      adjustPointBuy: (ability, delta) => {
        const current = get().draft.baseScores[ability] ?? 8;
        const nextScore = current + delta;
        set({
          draft: {
            ...get().draft,
            baseScores: {
              ...get().draft.baseScores,
              [ability]: nextScore,
            },
          },
        });
      },
      setRacialAsi: (asi) =>
        set({ draft: { ...get().draft, racialAsi: asi } }),
      toggleSkill: (skill) => {
        const selected = get().draft.skillProficiencies;
        const next = selected.includes(skill)
          ? selected.filter((s) => s !== skill)
          : [...selected, skill];
        set({ draft: { ...get().draft, skillProficiencies: next } });
      },
      toggleCantrip: (spellId) => {
        const selected = get().draft.cantripIds;
        const next = selected.includes(spellId)
          ? selected.filter((s) => s !== spellId)
          : [...selected, spellId];
        set({ draft: { ...get().draft, cantripIds: next } });
      },
      toggleSpell: (spellId) => {
        const selected = get().draft.spellIds;
        const next = selected.includes(spellId)
          ? selected.filter((s) => s !== spellId)
          : [...selected, spellId];
        set({ draft: { ...get().draft, spellIds: next } });
      },
      clearSkills: () =>
        set({ draft: { ...get().draft, skillProficiencies: [] } }),
      toggleInventory: (id) => {
        const inv = get().draft.inventory;
        const next = inv.includes(id)
          ? inv.filter((x) => x !== id)
          : [...inv, id];
        set({ draft: { ...get().draft, inventory: next } });
      },
      clearInventory: () =>
        set({ draft: { ...get().draft, inventory: [] } }),
      setPortraitPrompt: (prompt) =>
        set({ draft: { ...get().draft, portraitPrompt: prompt } }),
      setPortraitUrl: (url) =>
        set({ draft: { ...get().draft, portraitUrl: url } }),
      reset: (slot) => set({ draft: { ...EMPTY, slot: slot ?? null } }),
    }),
    {
      name: "mm.wizard.v4",
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? (undefined as unknown as Storage)
          : localStorage,
      ),
    },
  ),
);

export function isStepReachable(step: WizardStep, draft: WizardDraft): boolean {
  if (step === 1) return true;
  if (step === 2) return !!draft.raceId;
  if (step === 3) return !!draft.raceId && !!draft.classId;
  if (step === 4)
    return !!draft.raceId && !!draft.classId && !!draft.backgroundId;
  if (step === 5) {
    if (
      !draft.raceId ||
      !draft.classId ||
      !draft.backgroundId ||
      draft.name.trim().length === 0
    ) {
      return false;
    }
    const abilitiesOk = validateAbilityAssignment(
      draft.abilityMethod,
      draft.baseScores,
    ).valid;
    const racialOk = validateRacialAsi(draft.raceId, draft.racialAsi).valid;
    const cls = getClass(draft.classId);
    const skillsOk = cls
      ? validateSkillPicks(
          draft.skillProficiencies,
          cls.proficiencies.skills,
          cls.skillPickCount,
        ).valid
      : false;
    const spellsOk = validateSpellSelections({
      classId: draft.classId,
      cantripIds: draft.cantripIds,
      spellIds: draft.spellIds,
    }).valid;
    return abilitiesOk && racialOk && skillsOk && spellsOk;
  }
  return false;
}
