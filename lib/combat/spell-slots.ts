/**
 * Level 1 spell slot counts per PHB full/half/pact casters.
 * Non-casters return 0.
 */
const LEVEL_ONE_SLOTS: Record<string, number> = {
  bard: 2,
  cleric: 2,
  druid: 2,
  sorcerer: 2,
  wizard: 2,
  warlock: 1,
  paladin: 0,
  ranger: 0,
  artificer: 2,
};

export function getLevelOneSpellSlots(classId: string | null | undefined): number {
  if (!classId) return 0;
  const key = classId.toLowerCase().replace(/[^a-z]/g, "");
  for (const [cls, slots] of Object.entries(LEVEL_ONE_SLOTS)) {
    if (key.includes(cls)) return slots;
  }
  return 0;
}

export function canCastLeveledSpell(slotsRemaining: number): boolean {
  return slotsRemaining > 0;
}
