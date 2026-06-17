import { COMPENDIUM_BACKGROUNDS } from "./compendium/generated";

export const BACKGROUNDS = COMPENDIUM_BACKGROUNDS;

export function getBackground(id: string) {
  return BACKGROUNDS.find((b) => b.id === id);
}

