import {
  ART_STYLES,
  type Appearance,
  type ArtStyleId,
  DECORATIONS,
  THEMES,
  defaultAppearance,
  loadAppearance,
  saveAppearance,
} from "./appearance";
import { artScene } from "./art/scenes";
import { renderArtCompanion } from "./artCompanion";
import { renderCompanion } from "./companion";
import {
  type CompanionLook,
  HAIR_COLORS,
  HAIR_LENGTHS,
  HAIR_STYLES,
  OUTFITS,
  OUTFIT_STYLES,
  SKIN_TONES,
} from "./companionLook";
import { decorationMarkup } from "./decorations";
import { closeOnOutsideClick } from "./dialogs";

const panel = document.querySelector<HTMLDialogElement>("#appearance-panel")!;
const openButton = document.querySelector<HTMLButtonElement>("#appearance-toggle")!;
const closeButton = document.querySelector<HTMLButtonElement>("#appearance-close")!;
const decorationChoices = document.querySelector<HTMLDivElement>("#decoration-choices")!;
const themeChoices = document.querySelector<HTMLDivElement>("#theme-choices")!;
const artStyleChoices = document.querySelector<HTMLDivElement>("#art-style-choices")!;
const artStyleNote = document.querySelector<HTMLParagraphElement>("#art-style-note")!;
const themeFieldset = document.querySelector<HTMLFieldSetElement>("#theme-fieldset")!;
const decorationFieldset = document.querySelector<HTMLFieldSetElement>("#decoration-fieldset")!;
const calmToggle = document.querySelector<HTMLInputElement>("#calm-toggle")!;
const milestoneToggle = document.querySelector<HTMLInputElement>("#milestone-toggle")!;
const companionToggle = document.querySelector<HTMLInputElement>("#companion-toggle")!;
const companionOptions = document.querySelector<HTMLDivElement>("#companion-options")!;
const decorationLayer = document.querySelector<HTMLDivElement>("#decoration")!;

let appearance: Appearance;

/** Loads an art style's Google Font the first time the style is chosen, so Classic never waits for it. */
function loadFont(style: ArtStyleId): void {
  const font = ART_STYLES.find(({ id }) => id === style);
  if (font === undefined || !("font" in font) || document.querySelector(`link[data-art-font="${style}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${font.font}&display=swap`;
  link.dataset.artFont = style;
  document.head.append(link);
}

function apply(): void {
  const root = document.documentElement;
  const classic = appearance.artStyle === "classic";
  root.dataset.theme = appearance.theme;
  if (classic) delete root.dataset.art;
  else root.dataset.art = appearance.artStyle;
  loadFont(appearance.artStyle);
  root.toggleAttribute("data-calm", appearance.calm);

  // Classic shows the chosen edge design; an art style shows its own scenery instead.
  const scenery = classic ? appearance.decoration : `art-${appearance.artStyle}`;
  if (decorationLayer.dataset.decoration !== scenery) {
    decorationLayer.dataset.decoration = scenery;
    decorationLayer.innerHTML =
      appearance.artStyle === "classic" ? decorationMarkup(appearance.decoration) : artScene(appearance.artStyle);
  }
  themeFieldset.hidden = !classic;
  decorationFieldset.hidden = !classic;
  artStyleNote.hidden = classic;

  // The little girl keeps Classic company; each art style has its own companion.
  renderCompanion(appearance.companion && classic, appearance.look);
  renderArtCompanion(appearance.artStyle, appearance.companion);
  companionOptions.hidden = !appearance.companion || !classic;
}

function change(update: Partial<Appearance>): void {
  appearance = { ...appearance, ...update };
  saveAppearance(appearance);
  apply();
}

function choice(name: string, value: string, checked: boolean, label: Node[], onSelect: () => void): HTMLLabelElement {
  const input = document.createElement("input");
  input.type = "radio";
  input.name = name;
  input.value = value;
  input.checked = checked;
  input.addEventListener("change", onSelect);

  const option = document.createElement("label");
  option.className = "choice";
  option.append(input, ...label);
  return option;
}

function swatch(colors: readonly string[]): HTMLSpanElement {
  const dots = document.createElement("span");
  dots.className = "swatch";
  for (const color of colors) {
    const dot = document.createElement("span");
    dot.style.background = color;
    dots.append(dot);
  }
  return dots;
}

/** One row of choices for a part of the companion's look, such as hair color. */
function lookRow<K extends keyof CompanionLook>(
  label: string,
  part: K,
  options: readonly { id: CompanionLook[K]; name: string; color?: string }[],
): HTMLDivElement {
  const heading = document.createElement("p");
  heading.className = "look-label";
  heading.textContent = label;
  const choices = document.createElement("div");
  choices.className = "choices";
  choices.setAttribute("role", "radiogroup");
  choices.setAttribute("aria-label", label);
  choices.append(
    ...options.map(({ id, name, color }) => {
      const content = color === undefined ? [] : [swatch([color])];
      return choice(`look-${part}`, id, id === appearance.look[part], [...content, document.createTextNode(name)], () =>
        change({ look: { ...appearance.look, [part]: id } }),
      );
    }),
  );
  const row = document.createElement("div");
  row.append(heading, choices);
  return row;
}

function buildChoices(): void {
  artStyleChoices.replaceChildren(
    ...ART_STYLES.map(({ id, name, swatch: colors }) =>
      choice("art-style", id, id === appearance.artStyle, [swatch(colors), document.createTextNode(name)], () =>
        change({ artStyle: id }),
      ),
    ),
  );
  decorationChoices.replaceChildren(
    ...DECORATIONS.map(({ id, name }) =>
      choice("decoration", id, id === appearance.decoration, [document.createTextNode(name)], () =>
        change({ decoration: id }),
      ),
    ),
  );
  themeChoices.replaceChildren(
    ...THEMES.map(({ id, name, swatch: colors }) =>
      choice("theme", id, id === appearance.theme, [swatch(colors), document.createTextNode(name)], () =>
        change({ theme: id }),
      ),
    ),
  );
  calmToggle.checked = appearance.calm;
  milestoneToggle.checked = appearance.milestones;
  companionToggle.checked = appearance.companion;
  companionOptions.replaceChildren(
    lookRow("Hair color", "hairColor", HAIR_COLORS),
    lookRow("Hair style", "hairStyle", HAIR_STYLES),
    lookRow("Hair length", "hairLength", HAIR_LENGTHS),
    lookRow("Skin", "skin", SKIN_TONES),
    lookRow("Outfit", "outfitStyle", OUTFIT_STYLES),
    lookRow("Clothes color", "outfit", OUTFITS),
  );
}

export function milestonesEnabled(): boolean {
  return appearance.milestones;
}

export function initAppearance(): void {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  appearance = loadAppearance(defaultAppearance(prefersReducedMotion));
  apply();
  buildChoices();

  openButton.addEventListener("click", () => panel.showModal());
  closeButton.addEventListener("click", () => panel.close());
  calmToggle.addEventListener("change", () => change({ calm: calmToggle.checked }));
  milestoneToggle.addEventListener("change", () => change({ milestones: milestoneToggle.checked }));
  companionToggle.addEventListener("change", () => change({ companion: companionToggle.checked }));
  closeOnOutsideClick(panel);
}
