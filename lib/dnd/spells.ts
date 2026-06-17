import { COMPENDIUM_SPELLS } from "./compendium/generated";

export const SPELLS = COMPENDIUM_SPELLS;

function normalizeClassName(className: string): string {
  return className.trim().toLowerCase();
}

export function getSpellsForClass(classId: string | null | undefined) {
  if (!classId) return [];
  const normalized = normalizeClassName(classId);
  return SPELLS.filter((s) =>
    s.classes.some((c) => normalizeClassName(c) === normalized),
  );
}

export function getCantripsForClass(classId: string | null | undefined) {
  return getSpellsForClass(classId).filter((s) => s.level === 0);
}

export function getLevelOneSpellsForClass(classId: string | null | undefined) {
  return getSpellsForClass(classId).filter((s) => s.level === 1);
}

export function getSpellById(id: string) {
  return SPELLS.find((s) => s.id === id);
}

