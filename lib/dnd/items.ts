import type { InventoryItem } from "./types";
import { getBackground } from "./backgrounds";
import { getClass } from "./classes";
import { getRace } from "./races";

export const INVENTORY_ITEMS: readonly InventoryItem[] = [
  {
    id: "shortsword",
    name: "Shortsword",
    category: "weapon",
    slotCost: 2,
    description: "Light, fast, forgiving. The blade you reach for in tight halls.",
  },
  {
    id: "longsword",
    name: "Longsword",
    category: "weapon",
    slotCost: 3,
    description: "A duelist's blade with a soldier's weight. Versatile in any grip.",
  },
  {
    id: "greatsword",
    name: "Greatsword",
    category: "weapon",
    slotCost: 4,
    description: "Two-handed, two-stanced, ends arguments in one swing.",
  },
  {
    id: "shortbow",
    name: "Shortbow",
    category: "weapon",
    slotCost: 2,
    description: "Quick to draw, quiet enough for the forest.",
  },
  {
    id: "longbow",
    name: "Longbow",
    category: "weapon",
    slotCost: 3,
    description: "Range that decides battles before they begin.",
  },
  {
    id: "dagger-pair",
    name: "Pair of Daggers",
    category: "weapon",
    slotCost: 1,
    description: "One to throw, one to keep. Either way, it's a problem.",
  },
  {
    id: "quarterstaff",
    name: "Quarterstaff",
    category: "weapon",
    slotCost: 2,
    description: "Humble, honest, and the second-most-common weapon in any tavern.",
  },
  {
    id: "mace",
    name: "Mace",
    category: "weapon",
    slotCost: 2,
    description: "A blunt argument against armored opinions.",
  },
  {
    id: "torch-bundle",
    name: "Bundle of Torches",
    category: "item",
    slotCost: 1,
    description: "Four torches. Light, comfort, and a passable weapon against the wrong sort.",
  },
  {
    id: "rope",
    name: "Coiled Rope (50 ft)",
    category: "item",
    slotCost: 1,
    description: "Saves lives more often than swords. Doesn't get the credit.",
  },
  {
    id: "thieves-tools",
    name: "Thieves' Tools",
    category: "item",
    slotCost: 1,
    description: "Picks, files, and a strange optimism.",
  },
  {
    id: "bedroll",
    name: "Bedroll & Tinder",
    category: "item",
    slotCost: 2,
    description: "Camp, fire, sleep. The trinity of staying alive on the road.",
  },
  {
    id: "rations",
    name: "Travel Rations (7 days)",
    category: "item",
    slotCost: 2,
    description: "Hardtack, jerky, and the dim memory of butter.",
  },
  {
    id: "spellbook",
    name: "Personal Spellbook",
    category: "item",
    slotCost: 2,
    description: "Your incantations, in your handwriting. Don't let anyone else open it.",
  },
  {
    id: "holy-symbol",
    name: "Holy Symbol",
    category: "item",
    slotCost: 1,
    description: "A small, heavy reminder that you are not alone in the dark.",
  },
  {
    id: "lockbox",
    name: "Iron Lockbox",
    category: "item",
    slotCost: 2,
    description: "For things too valuable to lose and too dangerous to spend.",
  },
  {
    id: "healers-kit",
    name: "Healer's Kit",
    category: "medicine",
    slotCost: 2,
    description: "Bandages, salve, and the ten knots every field-medic learns first.",
  },
  {
    id: "healing-potion",
    name: "Potion of Healing",
    category: "medicine",
    slotCost: 1,
    description: "Tastes of iron and elderberry. Drink standing if you can.",
  },
  {
    id: "antitoxin",
    name: "Vial of Antitoxin",
    category: "medicine",
    slotCost: 1,
    description: "Bitter, slow, and the difference between a long convalescence and a short funeral.",
  },
  {
    id: "smelling-salts",
    name: "Smelling Salts",
    category: "medicine",
    slotCost: 1,
    description: "Wakes the unconscious. Sometimes wakes them angry.",
  },
  {
    id: "bandage-roll",
    name: "Bandage Roll",
    category: "medicine",
    slotCost: 1,
    description: "Linen, boiled clean. Wins more rests than it loses.",
  },
  {
    id: "herbal-poultice",
    name: "Herbal Poultice",
    category: "medicine",
    slotCost: 1,
    description: "Smells terrible. Works.",
  },
] as const;

export function getItem(id: string): InventoryItem | undefined {
  return INVENTORY_ITEMS.find((i) => i.id === id);
}

export function totalSlotCost(itemIds: readonly string[]): number {
  return itemIds.reduce((sum, id) => sum + (getItem(id)?.slotCost ?? 0), 0);
}

function toNeedles(lines: readonly string[]): string[] {
  return lines
    .flatMap((line) => line.split(/,| or /i))
    .map((s) => s.toLowerCase().replace(/[^a-z0-9'\s]/g, "").trim())
    .filter((s) => s.length > 2);
}

export function getAllowedInventoryIds(input: {
  raceId?: string | null;
  classId?: string | null;
  backgroundId?: string | null;
}): string[] {
  const cls = getClass(input.classId ?? "");
  const bg = getBackground(input.backgroundId ?? "");
  const race = getRace(input.raceId ?? "");
  const needles = toNeedles([
    ...(cls?.startingKit ?? []),
    ...(bg?.startingKit ?? []),
    ...(race?.traits ?? []),
  ]);

  const matched = INVENTORY_ITEMS.filter((item) => {
    const hay = `${item.name} ${item.description}`.toLowerCase();
    return needles.some((n) => hay.includes(n));
  }).map((i) => i.id);

  if (matched.length === 0) return INVENTORY_ITEMS.map((i) => i.id);
  return matched;
}
