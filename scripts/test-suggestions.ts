import { suggestPortraitPrompt } from "../lib/dnd/suggestions";

const CASES = [
  {
    label: "Orc Fighter + Soldier, named Brak (STR-driven)",
    raceId: "orc",
    classId: "fighter",
    backgroundId: "soldier",
    name: "Brak",
    abilities: { STR: 16, DEX: 13, CON: 14, INT: 9, WIS: 11, CHA: 8 } as const,
  },
  {
    label: "Gnome Sorcerer + Sage, named Pip (CHA-driven)",
    raceId: "gnome",
    classId: "sorcerer",
    backgroundId: "sage",
    name: "Pip",
    abilities: { STR: 8, DEX: 11, CON: 12, INT: 14, WIS: 10, CHA: 16 } as const,
  },
  {
    label: "Tiefling Bard + Criminal, named Vella (CHA-driven)",
    raceId: "tiefling",
    classId: "bard",
    backgroundId: "criminal",
    name: "Vella",
    abilities: { STR: 9, DEX: 12, CON: 14, INT: 13, WIS: 10, CHA: 17 } as const,
  },
  {
    label: "Partial context: only Race + Class set",
    raceId: "drow",
    classId: "rogue",
    backgroundId: undefined,
    name: "",
    abilities: undefined,
  },
];

for (const c of CASES) {
  console.log("\n=== " + c.label + " ===");
  console.log(
    suggestPortraitPrompt({
      raceId: c.raceId,
      classId: c.classId,
      backgroundId: c.backgroundId,
      name: c.name,
      abilities: c.abilities as
        | Record<"STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA", number>
        | undefined,
    }),
  );
}
