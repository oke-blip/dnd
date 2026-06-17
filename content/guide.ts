/**
 * D&D basic-rules glossary, written in-fiction for the Midnight Misfits world.
 * Designer-editable; consumed by the /guide page.
 */

export interface GuideEntry {
  term: string;
  summary: string;
}

export interface GuideSection {
  title: string;
  blurb: string;
  entries: GuideEntry[];
}

export const GUIDE: readonly GuideSection[] = [
  {
    title: "The Six Abilities",
    blurb:
      "Every misfit is measured along six axes. They will not love you all equally — pick your strengths and your sins on purpose.",
    entries: [
      {
        term: "Strength (STR)",
        summary:
          "Raw muscle. Lifting, breaking, swinging heavy steel. Front-line classes lean on it.",
      },
      {
        term: "Dexterity (DEX)",
        summary:
          "Speed, balance, fingertips. Rogues and archers live and die by their DEX rolls.",
      },
      {
        term: "Constitution (CON)",
        summary:
          "Stamina, lungs, the will to keep walking. Boosts your hit points and resists poison.",
      },
      {
        term: "Intelligence (INT)",
        summary:
          "What you know and what you can deduce. Wizards, mechanics, and meticulous planners.",
      },
      {
        term: "Wisdom (WIS)",
        summary:
          "Insight, perception, the small voice that says don't open that door. Priests and druids.",
      },
      {
        term: "Charisma (CHA)",
        summary:
          "Force of personality. Sorcerers, bards, jesters, and anyone who has ever sold something for more than it was worth.",
      },
    ],
  },
  {
    title: "The Core Loop",
    blurb:
      "A campaign cycles through narrative, exploration, and the rare but decisive moments where dice intervene.",
    entries: [
      {
        term: "Ability Check",
        summary:
          "Roll a d20, add the relevant ability modifier, compare to a difficulty class (DC). Beat it and the world bends to your intent.",
      },
      {
        term: "Saving Throw",
        summary:
          "Reactive ability check against an incoming effect — a fireball, a charm, a creeping fog. Fail and you suffer the full consequence.",
      },
      {
        term: "Initiative",
        summary:
          "When combat starts, everyone rolls DEX. Highest goes first, and the order persists for the encounter.",
      },
      {
        term: "Advantage / Disadvantage",
        summary:
          "Roll the d20 twice and take the higher (advantage) or lower (disadvantage). Granted by circumstance, granted by clever play.",
      },
      {
        term: "Short Rest / Long Rest",
        summary:
          "A short rest is an hour of tending wounds and breath; a long rest is a full night. Both restore different resources.",
      },
    ],
  },
  {
    title: "Combat in Brief",
    blurb:
      "Combat is not a math problem. It is a conversation conducted at the speed of dice.",
    entries: [
      {
        term: "Action",
        summary:
          "Your main move on a turn — attacking, casting, dashing, dodging, helping, hiding.",
      },
      {
        term: "Bonus Action",
        summary:
          "A second, smaller move available when a feature grants it (cunning action, second wind, off-hand strike).",
      },
      {
        term: "Reaction",
        summary:
          "Triggered out of turn, once per round, in response to a specific event — usually opportunity attacks or counterspells.",
      },
      {
        term: "Movement",
        summary:
          "Your speed in feet, split however you like across your turn. Difficult terrain costs double.",
      },
      {
        term: "Hit Points (HP)",
        summary:
          "When they reach zero you fall unconscious and begin death saving throws. Three failures and the story ends.",
      },
    ],
  },
  {
    title: "Building a Character",
    blurb:
      "Every misfit is a stack of decisions. The order matters less than that you make them deliberately.",
    entries: [
      {
        term: "Race",
        summary:
          "Where you come from and what your blood remembers. Adds passive traits and a small ability bonus.",
      },
      {
        term: "Class",
        summary:
          "What you have trained to do. Adds bigger ability bonuses, proficiencies, and your first feature.",
      },
      {
        term: "Background",
        summary:
          "Who your character was before adventuring. Grants thematic proficiencies, starting gear context, and roleplay hooks.",
      },
      {
        term: "Outfit",
        summary:
          "Assign ability scores with the Standard Array or Point Buy, pick class skill proficiencies, name your misfit, and fill a ten-slot pack.",
      },
      {
        term: "Portrait",
        summary:
          "A face for the road. Describe your misfit and four sketches will be conjured; the one you choose is the one the world will remember.",
      },
    ],
  },
] as const;
