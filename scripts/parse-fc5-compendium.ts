/**
 * Parses Fight Club 5e compendium XML into typed game data for Midnight Misfits.
 * Run: npm run parse:compendium
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const XML_PATH = path.join(ROOT, "FC5 Compendium (1).xml");
const OUT_PATH = path.join(ROOT, "lib", "dnd", "compendium", "generated.ts");

const STARTER_RACES = new Set([
  "Human",
  "Elf",
  "High Elf",
  "Wood Elf",
  "Dwarf",
  "Halfling",
  "Dragonborn",
  "Gnome",
  "Half-Elf",
  "Half-Orc",
  "Tiefling",
  "Orc",
]);

const STARTER_CLASSES = new Set([
  "Barbarian",
  "Bard",
  "Cleric",
  "Druid",
  "Fighter",
  "Monk",
  "Paladin",
  "Ranger",
  "Rogue",
  "Sorcerer",
  "Warlock",
  "Wizard",
]);

const SKIP_NAME = /\(One DnD\)|Sidekick/i;

const ABILITY_FULL: Record<string, string> = {
  Strength: "STR",
  Dexterity: "DEX",
  Constitution: "CON",
  Intelligence: "INT",
  Wisdom: "WIS",
  Charisma: "CHA",
};

const SKILLS = new Set([
  "Acrobatics",
  "Animal Handling",
  "Arcana",
  "Athletics",
  "Deception",
  "History",
  "Insight",
  "Intimidation",
  "Investigation",
  "Medicine",
  "Nature",
  "Perception",
  "Performance",
  "Persuasion",
  "Religion",
  "Sleight of Hand",
  "Stealth",
  "Survival",
]);

type AsiMode = "fixed" | "flexible-2024" | "pick-two-one";

interface ParsedTrait {
  name: string;
  text: string;
}

function decodeHtml(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function firstSentence(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const m = clean.match(/^(.+?[.!?])(\s|$)/);
  return m ? m[1] : clean.slice(0, 120);
}

function tag(xml: string, name: string): string | undefined {
  const re = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i");
  const m = xml.match(re);
  return m ? decodeHtml(m[1].trim()) : undefined;
}

function allTags(xml: string, name: string): string[] {
  const re = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(decodeHtml(m[1].trim()));
  return out;
}

function parseTraits(xml: string): ParsedTrait[] {
  const re = /<trait><name>([\s\S]*?)<\/name><text>([\s\S]*?)<\/text><\/trait>/gi;
  const traits: ParsedTrait[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    traits.push({
      name: decodeHtml(m[1].trim()),
      text: decodeHtml(m[2].trim()),
    });
  }
  return traits;
}

function parseAbilityTag(
  ability: string | undefined,
): Record<string, number> {
  if (!ability) return {};
  const bonuses: Record<string, number> = {};
  for (const part of ability.split(",")) {
    const m = part
      .trim()
      .match(
        /^(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)\s*\+(\d+)$/i,
      );
    if (m) bonuses[ABILITY_FULL[m[1]]] = Number(m[2]);
  }
  return bonuses;
}

function detectAsiMode(
  abilityBonuses: Record<string, number>,
  traits: ParsedTrait[],
): AsiMode {
  for (const t of traits) {
    const n = t.name.toLowerCase();
    if (!n.includes("ability score")) continue;
    const text = t.text.toLowerCase();
    if (text.includes("two other ability scores of your choice increase by 1")) {
      return "pick-two-one";
    }
    if (
      text.includes("increase one score by 2") &&
      text.includes("different score by 1")
    ) {
      return "flexible-2024";
    }
    if (text.includes("three different scores by 1")) {
      return "flexible-2024";
    }
  }
  if (Object.keys(abilityBonuses).length > 0) return "fixed";
  return "flexible-2024";
}

function splitBlocks(xml: string, tagName: string): string[] {
  const re = new RegExp(`<${tagName}>[\\s\\S]*?</${tagName}>`, "gi");
  return xml.match(re) ?? [];
}

function parseProficiency(prof: string | undefined): {
  savingThrows: string[];
  skills: string[];
} {
  if (!prof) return { savingThrows: [], skills: [] };
  const parts = prof.split(",").map((p) => p.trim());
  const savingThrows: string[] = [];
  const skills: string[] = [];
  for (const p of parts) {
    if (ABILITY_FULL[p]) {
      savingThrows.push(ABILITY_FULL[p]);
    } else if (SKILLS.has(p)) {
      skills.push(p);
    }
  }
  return { savingThrows, skills };
}

function parseLevel1Features(xml: string): string[] {
  const autolevelRe =
    /<autolevel level="1"[^>]*>([\s\S]*?)<\/autolevel>/gi;
  const features: string[] = [];
  let block: RegExpExecArray | null;
  while ((block = autolevelRe.exec(xml))) {
    const inner = block[1];
    const featRe =
      /<feature[^>]*><name>([\s\S]*?)<\/name><text>([\s\S]*?)<\/text><\/feature>/gi;
    let f: RegExpExecArray | null;
    while ((f = featRe.exec(inner))) {
      const name = decodeHtml(f[1].trim());
      if (/^Starting /i.test(name)) continue;
      if (features.includes(name)) continue;
      features.push(name);
    }
  }
  return features.slice(0, 6);
}

function parseStartingKit(xml: string): string[] {
  const autolevelRe =
    /<autolevel level="1"[^>]*>([\s\S]*?)<\/autolevel>/gi;
  let block: RegExpExecArray | null;
  while ((block = autolevelRe.exec(xml))) {
    const startRe =
      /<feature[^>]*><name>Starting [^<]+<\/name><text>([\s\S]*?)<\/text><\/feature>/i;
    const m = block[1].match(startRe);
    if (m) {
      const lines = decodeHtml(m[1])
        .split(/\n|•|·/)
        .map((l) => l.replace(/^[-*]\s*/, "").trim())
        .filter((l) => l.length > 2 && l.length < 80);
      return lines.slice(0, 5);
    }
  }
  return [];
}

function parseRaces(xml: string) {
  const seen = new Set<string>();
  const races: object[] = [];

  for (const block of splitBlocks(xml, "race")) {
    const name = tag(block, "name");
    if (!name || SKIP_NAME.test(name) || seen.has(name)) continue;
    seen.add(name);

    const traits = parseTraits(block);
    const desc = traits.find((t) => t.name === "Description");
    const lore = desc?.text.split("\n\n")[0]?.trim() ?? "";
    const abilityBonuses = parseAbilityTag(tag(block, "ability"));
    const asiMode = detectAsiMode(abilityBonuses, traits);
    const speed = Number(tag(block, "speed") ?? 30);
    const featureTraits = traits
      .filter(
        (t) =>
          ![
            "Description",
            "Age",
            "Size",
            "Life Span",
            "Languages",
            "Creature Type",
            "Ability Score Increase",
            "Ability Score Increases",
          ].includes(t.name),
      )
      .map((t) => t.name);

    const special =
      featureTraits.find((n) =>
        /flight|darkvision|breath|magic|resistance|fury|luck|step/i.test(n),
      ) ?? featureTraits[0] ?? "Racial traits";

    races.push({
      id: slugify(name),
      name,
      tier: STARTER_RACES.has(name) ? "starter" : "variant",
      tagline: firstSentence(lore) || name,
      lore: lore.slice(0, 1200),
      traits: featureTraits.slice(0, 8),
      specialPower: special,
      abilityBonuses,
      asiMode,
      speed: Number.isFinite(speed) ? speed : 30,
    });
  }

  races.sort((a, b) =>
    (a as { name: string }).name.localeCompare((b as { name: string }).name),
  );
  return races;
}

function parseClasses(xml: string) {
  const seen = new Set<string>();
  const classes: object[] = [];

  for (const block of splitBlocks(xml, "class")) {
    const name = tag(block, "name");
    if (!name || SKIP_NAME.test(name) || seen.has(name)) continue;
    seen.add(name);

    const hd = Number(tag(block, "hd") ?? 8) as 6 | 8 | 10 | 12;
    const numSkills = Number(tag(block, "numSkills") ?? 2);
    const { savingThrows, skills } = parseProficiency(tag(block, "proficiency"));
    const spellAbility = tag(block, "spellAbility");
    const primaryAbility = spellAbility
      ? [ABILITY_FULL[spellAbility] ?? savingThrows[0] ?? "STR"]
      : savingThrows.slice(0, 2);

    const descBlock = parseTraits(block).find((t) => t.name === "Description");
    const autolevelDesc = block.match(
      /<autolevel level="1"[^>]*>[\s\S]*?<text>([\s\S]*?)<\/text>/i,
    );
    const description =
      descBlock?.text.split("\n\n")[0]?.trim() ??
      (autolevelDesc ? decodeHtml(autolevelDesc[1]).slice(0, 400) : "");

    const armor = (tag(block, "armor") ?? "none")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const weapons = (tag(block, "weapons") ?? "none")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    classes.push({
      id: slugify(name),
      name,
      tier: STARTER_CLASSES.has(name) ? "starter" : "variant",
      tagline: firstSentence(description) || name,
      description: description.slice(0, 1200),
      hitDie: [6, 8, 10, 12].includes(hd) ? hd : 8,
      primaryAbility,
      savingThrows,
      abilityBonuses: {},
      skillPickCount: Number.isFinite(numSkills) ? numSkills : 2,
      proficiencies: { armor, weapons, skills },
      startingFeatures: parseLevel1Features(block),
      startingKit: parseStartingKit(block),
    });
  }

  classes.sort((a, b) =>
    (a as { name: string }).name.localeCompare((b as { name: string }).name),
  );
  return classes;
}

function parseBackgrounds(xml: string) {
  const seen = new Set<string>();
  const backgrounds: object[] = [];

  for (const block of splitBlocks(xml, "background")) {
    const name = tag(block, "name");
    if (!name || SKIP_NAME.test(name) || seen.has(name)) continue;
    seen.add(name);

    const traits = parseTraits(block);
    const description =
      traits.find((t) => t.name === "Description")?.text.split("\n\n")[0]?.trim() ??
      "";
    const featureTrait =
      traits.find((t) => /feature/i.test(t.name)) ??
      traits.find((t) => t.name !== "Description");
    const proficiencies = (tag(block, "proficiency") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const startingKit = (() => {
      const equipmentTrait = traits.find((t) => /equipment/i.test(t.name));
      if (!equipmentTrait) return [];
      return equipmentTrait.text
        .split(/\n|•|·/)
        .map((l) => l.replace(/^[-*]\s*/, "").trim())
        .filter((l) => l.length > 2 && l.length < 80)
        .slice(0, 6);
    })();

    backgrounds.push({
      id: slugify(name),
      name,
      tier: "variant",
      description: description.slice(0, 1200),
      feature: featureTrait?.name ?? "Background Feature",
      proficiencies,
      startingKit,
      abilityBonuses: {},
    });
  }

  backgrounds.sort((a, b) =>
    (a as { name: string }).name.localeCompare((b as { name: string }).name),
  );
  return backgrounds;
}

function parseSpells(xml: string) {
  const seen = new Set<string>();
  const spells: object[] = [];
  for (const block of splitBlocks(xml, "spell")) {
    const name = tag(block, "name");
    if (!name || seen.has(name) || /\(UA\)/i.test(name)) continue;
    seen.add(name);

    const classes = (tag(block, "classes") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !/Blood Curses/i.test(s))
      .map((s) => s.replace(/\s*\(.+?\)\s*/g, "").trim());
    if (classes.length === 0) continue;

    const schoolRaw = tag(block, "school") ?? "";
    const level = schoolRaw === "C" ? 0 : 1;
    const description = (tag(block, "text") ?? "").slice(0, 900);

    spells.push({
      id: slugify(name),
      name,
      level,
      school: schoolRaw,
      classes,
      description,
    });
  }

  spells.sort((a, b) =>
    (a as { name: string }).name.localeCompare((b as { name: string }).name),
  );
  return spells;
}

function main() {
  if (!fs.existsSync(XML_PATH)) {
    console.error(`Missing compendium: ${XML_PATH}`);
    process.exit(1);
  }

  console.log("Reading FC5 compendium…");
  const xml = fs.readFileSync(XML_PATH, "utf8");
  const races = parseRaces(xml);
  const classes = parseClasses(xml);
  const backgrounds = parseBackgrounds(xml);
  const spells = parseSpells(xml);

  const out = `/* eslint-disable */
/**
 * AUTO-GENERATED by scripts/parse-fc5-compendium.ts — do not edit by hand.
 * Source: FC5 Compendium (1).xml
 * Races: ${races.length} · Classes: ${classes.length} · Backgrounds: ${backgrounds.length} · Spells: ${spells.length}
 */
import type { Background, CharacterClass, Race, SpellDefinition } from "../types";

export const COMPENDIUM_RACES: readonly Race[] = ${JSON.stringify(races, null, 2)} as readonly Race[];

export const COMPENDIUM_CLASSES: readonly CharacterClass[] = ${JSON.stringify(classes, null, 2)} as readonly CharacterClass[];

export const COMPENDIUM_BACKGROUNDS: readonly Background[] = ${JSON.stringify(backgrounds, null, 2)} as readonly Background[];

export const COMPENDIUM_SPELLS: readonly SpellDefinition[] = ${JSON.stringify(spells, null, 2)} as readonly SpellDefinition[];
`;

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, out, "utf8");
  console.log(
    `Wrote ${races.length} races, ${classes.length} classes, ${backgrounds.length} backgrounds, ${spells.length} spells → ${OUT_PATH}`,
  );
}

main();
