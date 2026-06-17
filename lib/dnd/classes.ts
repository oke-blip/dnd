import { COMPENDIUM_CLASSES } from "./compendium/generated";

export const CLASSES = COMPENDIUM_CLASSES;
export const STARTER_CLASSES = CLASSES.filter((c) => c.tier === "starter");
export const VARIANT_CLASSES = CLASSES.filter((c) => c.tier === "variant");

export function getClass(id: string) {
  return CLASSES.find((c) => c.id === id);
}
