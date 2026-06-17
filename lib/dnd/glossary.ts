import { getBackground } from "./backgrounds";
import { getClass } from "./classes";
import { getRace } from "./races";

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export function buildGlossary(input: {
  raceId?: string | null;
  classId?: string | null;
  backgroundId?: string | null;
}): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  const race = getRace(input.raceId ?? "");
  const cls = getClass(input.classId ?? "");
  const background = getBackground(input.backgroundId ?? "");

  if (race) {
    entries.push({
      term: race.name,
      definition: `${race.name}: ${race.traits.slice(0, 4).join(", ")}.`,
    });
    for (const trait of race.traits.slice(0, 8)) {
      entries.push({
        term: trait,
        definition: `${trait} is a racial trait of ${race.name}.`,
      });
    }
  }
  if (cls) {
    entries.push({
      term: cls.name,
      definition: `${cls.name}: d${cls.hitDie}, ${cls.skillPickCount} skill choices, saving throws ${cls.savingThrows.join(", ")}.`,
    });
    for (const feat of cls.startingFeatures.slice(0, 6)) {
      entries.push({
        term: feat,
        definition: `Class feature: ${feat}.`,
      });
    }
  }
  if (background) {
    entries.push({
      term: background.name,
      definition: `${background.name} background. Feature: ${background.feature}.`,
    });
    if (background.feature) {
      entries.push({
        term: background.feature,
        definition: `${background.name} background feature.`,
      });
    }
  }

  const seen = new Set<string>();
  return entries.filter((e) => {
    const key = e.term.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

