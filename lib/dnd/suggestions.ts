import { getClass } from "./classes";
import { getBackground } from "./backgrounds";
import { getRace } from "./races";
import { abilityModifier } from "./rules";
import type { Ability, AbilityScores } from "./types";

/**
 * Context-aware portrait-prompt suggestion engine.
 *
 * The Random Suggestion button is NOT permitted to invent unrelated
 * characters — it must compose a coherent sketch from whatever the player
 * has already chosen. We only roll over the slots that are still free
 * (descriptive flourish, age, mood, props) and keep the structural slots
 * (race, class, background, signature ability) locked.
 */

interface SuggestionContext {
  raceId?: string | null;
  classId?: string | null;
  backgroundId?: string | null;
  name?: string;
  abilities?: AbilityScores;
}

const RACE_VISUAL: Record<
  string,
  { adjective: string; feature: string; hint: string }
> = {
  human: {
    adjective: "weathered",
    feature: "a windburnt jaw and a scar above one brow",
    hint: "ordinary clothes that have been mended too many times",
  },
  orc: {
    adjective: "broad-shouldered",
    feature: "tusks the length of a thumb and a flat, broken nose",
    hint: "war paint long faded into the skin",
  },
  elf: {
    adjective: "tall, slender",
    feature: "pointed ears and pale, almost luminous eyes",
    hint: "a single braid woven with bone beads",
  },
  "dark-elf": {
    adjective: "ash-skinned, sharp-cheeked",
    feature: "white hair shaved at the temples and silver-pricked irises",
    hint: "a dark cowl drawn to keep the daylight off",
  },
  gnome: {
    adjective: "small, wiry",
    feature: "an oversized brow and ink-stained fingertips",
    hint: "a coat patched with too many pockets",
  },
  "green-orc": {
    adjective: "lean and moss-streaked",
    feature: "skin the color of deep forest shade and lichen tattoos",
    hint: "a totem braided into the hair",
  },
  "blood-orc": {
    adjective: "scarred",
    feature: "rust-dark skin and a single crimson stripe across the cheek",
    hint: "old battle-bandages still wrapped around the forearm",
  },
  beastman: {
    adjective: "half-feral",
    feature: "subtle horns and a coarse mane along the neck",
    hint: "the right number of teeth, in the wrong arrangement",
  },
  dragonkin: {
    adjective: "regal, scaled",
    feature: "subtle iridescent scales along the temples and a strong jaw",
    hint: "eyes that catch firelight even when there is no fire",
  },
  goblin: {
    adjective: "small, sharp-eyed",
    feature: "long ears and a too-clever grin",
    hint: "trinkets pinched from at least three different rooms",
  },
  undead: {
    adjective: "hollow-cheeked",
    feature: "skin like cold parchment and eyes that don't quite blink",
    hint: "stitched cuffs and a thread of brass mending across the jaw",
  },
};

const CLASS_VISUAL: Record<
  string,
  { silhouette: string; signature: string; bearing: string }
> = {
  archer: {
    silhouette: "a longbow strapped across the back",
    signature: "a quiver of fletched arrows over one shoulder",
    bearing: "patient, eyes always reading the wind",
  },
  warrior: {
    silhouette: "battered chainmail and a heavy blade at the hip",
    signature: "a notched shield and gauntleted fists",
    bearing: "rooted, the bearing of someone who has held a line",
  },
  knight: {
    silhouette: "plate armor under a stained white tabard",
    signature: "a sigil-stamped pauldron and a worn oath-token at the throat",
    bearing: "upright, with the watchful stillness of a sworn duty",
  },
  priest: {
    silhouette: "dark robes belted with a simple cord",
    signature: "a holy symbol hung over the chest and a healer's kit at the side",
    bearing: "calm, attentive, the steady hands of someone used to mending",
  },
  monk: {
    silhouette: "simple wraps over a lean frame",
    signature: "calloused knuckles and a quarterstaff carried loose in one hand",
    bearing: "centered, breath even, eyes half-lidded between thoughts",
  },
  sorcerer: {
    silhouette: "layered robes with magical runework stitched along the hem",
    signature: "faint sparks gathering at the fingertips",
    bearing: "barely-contained, like something is whispering just under the skin",
  },
  warlock: {
    silhouette: "dark layered coats and a heavy pact-tome at the belt",
    signature: "an arcane focus pendant and a faint shadow that doesn't quite match the pose",
    bearing: "wary, as though listening to a second voice",
  },
  bard: {
    silhouette: "fine traveler's coat and a slung lute or fiddle",
    signature: "diplomat's papers tucked at the belt and a rapier at the hip",
    bearing: "easy, performative, the half-smile of someone who has read your country",
  },
  druid: {
    silhouette: "earth-stained robes layered with woven leaves",
    signature: "a wooden focus carved from heart-of-oak and a curved sickle",
    bearing: "still, watchful, half-belonging to the forest behind them",
  },
  shaman: {
    silhouette: "ritual furs and a feather-trimmed cloak",
    signature: "a totem-spear and ancestral charms strung across the chest",
    bearing: "thoughtful, sometimes turning to listen to nothing visible",
  },
  rogue: {
    silhouette: "dark leathers fitted close, hood half drawn",
    signature: "twin daggers crossed at the back and a roll of thieves' tools",
    bearing: "loose-limbed, half a step from disappearing into shadow",
  },
  jester: {
    silhouette: "patchwork motley darkened by road and soot",
    signature: "a bell-trimmed collar and three throwing daggers worn like jewelry",
    bearing: "grinning, but the grin doesn't always reach the eyes",
  },
  beastmaster: {
    silhouette: "rugged hunter's leathers and a worn harness for a companion",
    signature: "a hunting horn at the hip and a shortbow across the back",
    bearing: "alert, scanning the brush, often turning as though answering a sound",
  },
};

const BACKGROUND_VISUAL: Record<string, string> = {
  acolyte: "prayer beads, a small holy text, and ceremonial wear layered under travel gear",
  criminal: "lockpicks, coded notes, and practical street-worn clothes",
  sage: "ink-stained fingers, tucked scrolls, and a satchel of reference notes",
  soldier: "regimental marks on worn equipment and disciplined posture",
  hermit: "simple travel kit, weathered cloak, and careful self-reliance",
};

const NEUTRAL_MOODS = [
  "calm but unreadable",
  "tired in the way that long roads make tired",
  "quietly amused by something just out of frame",
  "patient, with the patience of someone who has waited longer than anyone alive",
  "watchful, never quite looking at the painter",
  "guarded, like the painting itself is a risk",
] as const;

const NEUTRAL_LIGHTS = [
  "lantern-lit from below, casting deep shadows along the brow",
  "rim-lit by an off-frame moon",
  "candlelit from one side, the other half lost to dusk",
  "back-lit, the face half-obscured by hood-shadow",
  "torchlight catching warm highlights along the cheek",
] as const;

interface DraftedRoles {
  primary: Ability | null;
  weakness: Ability | null;
}

function pickDrivers(abilities: AbilityScores | undefined): DraftedRoles {
  if (!abilities) return { primary: null, weakness: null };
  let high: { a: Ability; m: number } | null = null;
  let low: { a: Ability; m: number } | null = null;
  for (const k of Object.keys(abilities) as Ability[]) {
    const m = abilityModifier(abilities[k]);
    if (high === null || m > high.m) high = { a: k, m };
    if (low === null || m < low.m) low = { a: k, m };
  }
  return { primary: high?.a ?? null, weakness: low?.a ?? null };
}

const ABILITY_FLAVOR: Record<Ability, { strong: string; weak: string }> = {
  STR: {
    strong: "built for heavy work, shoulders broad enough to crowd a doorway",
    weak: "narrower than the work demands",
  },
  DEX: {
    strong: "loose-limbed, fingertips always moving",
    weak: "stiffer than the silhouette suggests",
  },
  CON: {
    strong: "the steady stance of someone hard to put down",
    weak: "pale in a way that suggests they should rest more than they do",
  },
  INT: {
    strong: "eyes that catalogue before they greet",
    weak: "wearing a look that has missed an instruction or two",
  },
  WIS: {
    strong: "a stillness that listens before it speaks",
    weak: "with a glance that arrives a beat late to the world",
  },
  CHA: {
    strong: "a presence that fills the room before the body does",
    weak: "easily overlooked, even from the front of a room",
  },
};

function pick<T>(arr: readonly T[], seed: number): T {
  return arr[seed % arr.length];
}

function hashSuggestionSeed(ctx: {
  raceId?: string | null;
  classId?: string | null;
  backgroundId?: string | null;
  name?: string;
}): number {
  const s = `${ctx.raceId ?? ""}|${ctx.classId ?? ""}|${ctx.backgroundId ?? ""}|${ctx.name ?? ""}`;
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Build a coherent portrait prompt from the player's current draft.
 * Any unselected slot is omitted (no "blank" race/class is invented).
 */
export function suggestPortraitPrompt(ctx: SuggestionContext): string {
  const race = ctx.raceId ? getRace(ctx.raceId) : undefined;
  const cls = ctx.classId ? getClass(ctx.classId) : undefined;
  const background = ctx.backgroundId ? getBackground(ctx.backgroundId) : undefined;
  const seed = hashSuggestionSeed(ctx);

  const raceVisual = race
    ? (RACE_VISUAL[race.id] ?? {
        adjective: "striking",
        feature: `distinctive ${race.name.toLowerCase()} bearing`,
        hint: "travel-worn garb suited to the road",
      })
    : undefined;
  const classVisual = cls
    ? (CLASS_VISUAL[cls.id] ?? {
        silhouette: `${cls.name.toLowerCase()} gear and bearing`,
        signature: "tools of their trade at the belt",
        bearing: "practiced posture shaped by long training",
      })
    : undefined;
  const backgroundVisual = background
    ? (BACKGROUND_VISUAL[background.id] ??
      `${background.name.toLowerCase()} keepsakes and practical kit details`)
    : undefined;

  const drivers = pickDrivers(ctx.abilities);
  const mood = pick(NEUTRAL_MOODS, seed);
  const light = pick(NEUTRAL_LIGHTS, seed >> 3);

  const subjectParts: string[] = [];
  if (raceVisual) {
    const adj = raceVisual.adjective;
    const raceArticle = /^[aeiou]/i.test(adj) ? "an" : "a";
    subjectParts.push(`${raceArticle} ${adj} ${race?.name.toLowerCase()}`);
  } else {
    subjectParts.push("an adventurer");
  }
  if (cls) {
    subjectParts.push(cls.name.toLowerCase());
  }

  const subject = subjectParts.join(" ");
  const namePart = ctx.name && ctx.name.trim().length > 0 ? `named ${ctx.name.trim()}, ` : "";

  const sentences: string[] = [];

  // Sentence 1: who they are, head-to-shoulder description.
  sentences.push(
    `${capitalize(namePart + subject)}, ${raceVisual?.feature ?? "a face shaped by hard miles"}.`,
  );

  // Sentence 2: silhouette + class signature.
  if (classVisual) {
    sentences.push(
      `${capitalize(classVisual.silhouette)}, ${classVisual.signature}.`,
    );
  }

  // Sentence 3: ability-driven flavor.
  if (drivers.primary) {
    const f = ABILITY_FLAVOR[drivers.primary].strong;
    sentences.push(capitalize(f) + ".");
  }

  // Sentence 4: background tells.
  if (backgroundVisual) {
    const backgroundName = background?.name.toLowerCase() ?? "";
    const article = /^[aeiou]/i.test(backgroundName) ? "an" : "a";
    sentences.push(
      `Equipment tells of ${article} ${backgroundName} past — ${backgroundVisual}.`,
    );
  }

  // Sentence 5: bearing + race hint.
  const bearing = classVisual?.bearing;
  const raceHint = raceVisual?.hint;
  if (bearing || raceHint) {
    const parts = [bearing, raceHint].filter(Boolean) as string[];
    sentences.push(capitalize(parts.join(", ")) + ".");
  }

  // Sentence 6: mood + lighting.
  sentences.push(`Expression ${mood}, ${light}.`);

  return sentences.join(" ");
}

function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
