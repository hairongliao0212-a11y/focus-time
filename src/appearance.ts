import { type CompanionLook, DEFAULT_LOOK, parseLook } from "./companionLook";
import { loadJson } from "./storage";

const STORAGE_KEY = "focus-timer.appearance";

/**
 * Whole-page looks. Classic uses the color themes and edge designs below; every other style brings its own colors,
 * scenery, fonts and companion. `font` is the Google Fonts family the style needs, loaded when it's first chosen.
 */
export const ART_STYLES = [
  { id: "classic", name: "Classic", swatch: ["#a8577f", "#b89b5e", "#fcf8f7"] },
  {
    id: "surrealism",
    name: "Surrealism",
    swatch: ["#2f3e55", "#b8592c", "#cfe0ea"],
    font: "Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500",
  },
  {
    id: "artNouveau",
    name: "Art Nouveau",
    swatch: ["#4f6440", "#c99aab", "#f1e6cf"],
    font: "Cormorant+SC:wght@500;600",
  },
  { id: "popArt", name: "Pop art", swatch: ["#ff5fa2", "#2dc5e8", "#ffd23f"], font: "Bangers&family=Archivo+Black" },
  { id: "cubism", name: "Cubism", swatch: ["#c8893f", "#2f4f6b", "#e9dcc2"], font: "Stardos+Stencil:wght@400;700" },
  {
    id: "artDeco",
    name: "Art Deco",
    swatch: ["#1d4d4f", "#c9a54c", "#f2ead8"],
    font: "Poiret+One&family=Josefin+Sans:wght@300;400;600",
  },
  {
    id: "impressionism",
    name: "Impressionism",
    swatch: ["#3d5a8a", "#e48fa8", "#f5d68c"],
    font: "Parisienne",
  },
  {
    id: "inkWash",
    name: "Ink wash",
    swatch: ["#1f1d1a", "#a8382b", "#f4efe3"],
    font: "Ma+Shan+Zheng",
  },
  {
    id: "ukiyoe",
    name: "Ukiyo-e",
    swatch: ["#1f3a5f", "#b5402a", "#efe4cf"],
    font: "Shippori+Mincho:wght@400;600;800",
  },
] as const;

/** Swatch colors are the theme's accent, timer, and soft colors in light mode. */
export const THEMES = [
  { id: "blush", name: "Blush", swatch: ["#a8577f", "#b76e8f", "#f6e6ec"] },
  { id: "sage", name: "Sage", swatch: ["#4f7a60", "#5b7f6a", "#e2ebdf"] },
  { id: "lavender", name: "Lavender", swatch: ["#6a59b0", "#7e6cc4", "#ebe6f8"] },
  { id: "ocean", name: "Ocean", swatch: ["#366a88", "#4a86a6", "#dfecf3"] },
  { id: "latte", name: "Latte", swatch: ["#85643e", "#9b7a52", "#f0e7d8"] },
  { id: "ink", name: "Ink", swatch: ["#222222", "#5a5a5a", "#ececec"] },
] as const;

export const DECORATIONS = [
  { id: "none", name: "None" },
  { id: "ripples", name: "Water ripples" },
  { id: "clouds", name: "Clouds" },
  { id: "waves", name: "Waves" },
  { id: "bamboo", name: "Bamboo" },
  { id: "tree-shadow", name: "Leaf shadow" },
  { id: "snow", name: "Snow" },
] as const;

export type ArtStyleId = (typeof ART_STYLES)[number]["id"];
export type ThemeId = (typeof THEMES)[number]["id"];
export type DecorationId = (typeof DECORATIONS)[number]["id"];

export interface Appearance {
  artStyle: ArtStyleId;
  theme: ThemeId;
  decoration: DecorationId;
  /** True turns off decoration motion. */
  calm: boolean;
  /** True shows confetti and a message at every 25 minutes of focus. */
  milestones: boolean;
  /** True shows the little companion in the corner. */
  companion: boolean;
  look: CompanionLook;
}

export function defaultAppearance(prefersReducedMotion: boolean): Appearance {
  return {
    artStyle: "classic",
    theme: "blush",
    decoration: "none",
    calm: prefersReducedMotion,
    milestones: true,
    companion: true,
    look: DEFAULT_LOOK,
  };
}

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function isArtStyleId(value: unknown): value is ArtStyleId {
  return ART_STYLES.some((style) => style.id === value);
}

function isDecorationId(value: unknown): value is DecorationId {
  return DECORATIONS.some((decoration) => decoration.id === value);
}

/** Keeps each saved setting that is valid and uses the default for the rest. */
export function parseAppearance(saved: unknown, fallback: Appearance): Appearance {
  if (typeof saved !== "object" || saved === null) return fallback;
  const { artStyle, theme, decoration, calm, milestones, companion, look } = saved as Record<string, unknown>;
  return {
    artStyle: isArtStyleId(artStyle) ? artStyle : fallback.artStyle,
    theme: isThemeId(theme) ? theme : fallback.theme,
    decoration: isDecorationId(decoration) ? decoration : fallback.decoration,
    calm: typeof calm === "boolean" ? calm : fallback.calm,
    milestones: typeof milestones === "boolean" ? milestones : fallback.milestones,
    companion: typeof companion === "boolean" ? companion : fallback.companion,
    look: parseLook(look, fallback.look),
  };
}

export function loadAppearance(fallback: Appearance, storage: Storage = localStorage): Appearance {
  return parseAppearance(loadJson(STORAGE_KEY, storage), fallback);
}

export function saveAppearance(appearance: Appearance, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(appearance));
}
