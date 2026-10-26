import {
  type Appearance,
  DECORATIONS,
  THEMES,
  defaultAppearance,
  loadAppearance,
  saveAppearance,
} from "./appearance";
import { decorationMarkup } from "./decorations";
import { closeOnOutsideClick } from "./dialogs";

const panel = document.querySelector<HTMLDialogElement>("#appearance-panel")!;
const openButton = document.querySelector<HTMLButtonElement>("#appearance-toggle")!;
const closeButton = document.querySelector<HTMLButtonElement>("#appearance-close")!;
const decorationChoices = document.querySelector<HTMLDivElement>("#decoration-choices")!;
const themeChoices = document.querySelector<HTMLDivElement>("#theme-choices")!;
const calmToggle = document.querySelector<HTMLInputElement>("#calm-toggle")!;
const milestoneToggle = document.querySelector<HTMLInputElement>("#milestone-toggle")!;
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
  closeOnOutsideClick(panel);
}
