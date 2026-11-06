/** The choices for how the companion looks; each color is a CSS value. */
export const HAIR_COLORS = [
  { id: "black", name: "Black", color: "#2b2326" },
  { id: "brown", name: "Brown", color: "#5a3a2a" },
  { id: "chestnut", name: "Chestnut", color: "#8a5232" },
  { id: "blonde", name: "Blonde", color: "#d9b26a" },
  { id: "auburn", name: "Auburn", color: "#a1452e" },
  { id: "rose", name: "Rose", color: "#d98aa8" },
] as const;

export const HAIR_STYLES = [
  { id: "bun", name: "Bun" },
  { id: "ponytail", name: "Ponytail" },
  { id: "loose", name: "Loose" },
  { id: "braids", name: "Braids" },
  { id: "twinBuns", name: "Twin buns" },
  { id: "bob", name: "Bob" },
  { id: "highPonytail", name: "High ponytail" },
  { id: "twinTails", name: "Twin tails" },
  { id: "curly", name: "Curly" },
  { id: "halfUp", name: "Half-up bun" },
  { id: "waves", name: "Big waves" },
] as const;

export const HAIR_LENGTHS = [
  { id: "short", name: "Short" },
  { id: "long", name: "Long" },
] as const;

export const SKIN_TONES = [
  { id: "porcelain", name: "Porcelain", color: "#f8e1d2" },
  { id: "light", name: "Light", color: "#f1cfb5" },
  { id: "medium", name: "Medium", color: "#d9a982" },
  { id: "tan", name: "Tan", color: "#b47e57" },
  { id: "deep", name: "Deep", color: "#7a4e33" },
] as const;

export const OUTFIT_STYLES = [
  { id: "dress", name: "Dress" },
  { id: "pants", name: "Top & pants" },
  { id: "skirt", name: "Top & skirt" },
] as const;

/** "theme" dresses her in the current theme's color, so she changes with it. */
export const OUTFITS = [
  { id: "theme", name: "Match theme", color: "var(--timer)" },
  { id: "cream", name: "Cream", color: "#eadcc6" },
  { id: "sky", name: "Sky", color: "#8fb6d8" },
  { id: "mint", name: "Mint", color: "#9cc9a8" },
  { id: "lilac", name: "Lilac", color: "#b9a3d9" },
  { id: "coral", name: "Coral", color: "#e58f7e" },
  { id: "charcoal", name: "Charcoal", color: "#4a4a52" },
] as const;

export interface CompanionLook {
  hairColor: (typeof HAIR_COLORS)[number]["id"];
  hairStyle: (typeof HAIR_STYLES)[number]["id"];
  hairLength: (typeof HAIR_LENGTHS)[number]["id"];
  skin: (typeof SKIN_TONES)[number]["id"];
  outfit: (typeof OUTFITS)[number]["id"];
  outfitStyle: (typeof OUTFIT_STYLES)[number]["id"];
}

export const DEFAULT_LOOK: CompanionLook = {
  hairColor: "black",
  hairStyle: "bun",
  hairLength: "long",
  skin: "light",
  outfit: "theme",
  outfitStyle: "dress",
};

/** The saved value if it is one of the list's ids, otherwise the fallback. */
function pick<T extends string>(options: readonly { id: T }[], value: unknown, fallback: T): T {
  return options.find((option) => option.id === value)?.id ?? fallback;
}

/** Keeps each saved choice that is valid and uses the fallback for the rest. */
export function parseLook(saved: unknown, fallback: CompanionLook = DEFAULT_LOOK): CompanionLook {
  if (typeof saved !== "object" || saved === null) return fallback;
  const { hairColor, hairStyle, hairLength, skin, outfit, outfitStyle } = saved as Record<string, unknown>;
  return {
    hairColor: pick(HAIR_COLORS, hairColor, fallback.hairColor),
    hairStyle: pick(HAIR_STYLES, hairStyle, fallback.hairStyle),
    hairLength: pick(HAIR_LENGTHS, hairLength, fallback.hairLength),
    skin: pick(SKIN_TONES, skin, fallback.skin),
    outfit: pick(OUTFITS, outfit, fallback.outfit),
    outfitStyle: pick(OUTFIT_STYLES, outfitStyle, fallback.outfitStyle),
  };
}

/** The colors to paint her with, as CSS values. */
export function lookColors(look: CompanionLook): { hair: string; skin: string; outfit: string } {
  const find = <T extends { id: string; color: string }>(options: readonly T[], id: string) =>
    options.find((option) => option.id === id)!.color;
  return {
    hair: find(HAIR_COLORS, look.hairColor),
    skin: find(SKIN_TONES, look.skin),
    outfit: find(OUTFITS, look.outfit),
  };
}
