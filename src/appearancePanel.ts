import {
  type Appearance,
  DECORATIONS,
  THEMES,
  defaultAppearance,
  loadAppearance,
  saveAppearance,
} from "./appearance";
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
const calmToggle = document.querySelector<HTMLInputElement>("#calm-toggle")!;
const milestoneToggle = document.querySelector<HTMLInputElement>("#milestone-toggle")!;
const companionToggle = document.querySelector<HTMLInputElement>("#companion-toggle")!;
const companionOptions = document.querySelector<HTMLDivElement>("#companion-options")!;
const decorationLayer = document.querySelector<HTMLDivElement>("#decoration")!;

let appearance: Appearance;

function apply(): void {
  const root = document.documentElement;
  root.dataset.theme = appearance.theme;
  root.toggleAttribute("data-calm", appearance.calm);
  if (decorationLayer.dataset.decoration !== appearance.decoration) {
    decorationLayer.dataset.decoration = appearance.decoration;
    decorationLayer.innerHTML = decorationMarkup(appearance.decoration);
  }
  renderCompanion(appearance.companion, appearance.look);
  companionOptions.hidden = !appearance.companion;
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
