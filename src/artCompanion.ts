import type { ArtStyleId } from "./appearance";
import { DECO_LAMP } from "./art/artDeco";
import { DRAGONFLY } from "./art/artNouveau";
import { CUBIST_GUITAR } from "./art/cubism";
import { RENOIR_GIRL } from "./art/impressionism";
import { BADA_BIRD } from "./art/inkWash";
import { SPEECH_BUBBLE } from "./art/popArt";
import { MELTING_CLOCK } from "./art/surrealism";
import { KUNIYOSHI_CAT } from "./art/ukiyoe";
import { formatShortDuration } from "./calendar";

/** A companion for an art style: its drawing, a label for screen readers, and the ways it can react to a tap. */
export interface ArtCompanion {
  label: string;
  markup: string;
  /** Each reaction is a CSS animation in the style's stylesheet; "time" also shows today's focus time. */
  reactions: readonly string[];
  /** Words the companion says, if any: each tap puts a different one in its `.art-word` element. */
  words?: readonly string[];
}

export const ART_COMPANIONS: Record<Exclude<ArtStyleId, "classic">, ArtCompanion> = {
  surrealism: MELTING_CLOCK,
  artNouveau: DRAGONFLY,
  popArt: SPEECH_BUBBLE,
  cubism: CUBIST_GUITAR,
  artDeco: DECO_LAMP,
  impressionism: RENOIR_GIRL,
  inkWash: BADA_BIRD,
  ukiyoe: KUNIYOSHI_CAT,
};

/** Long enough for the slowest reaction to finish before the companion settles again. */
const REACTION_MS = 2_400;

const button = document.querySelector<HTMLButtonElement>("#art-companion")!;

let shownStyle: ArtStyleId | null = null;
let lastReaction: string | null = null;
let settleTimer: number | undefined;
let random: () => number = Math.random;
let todayFocusMs: () => number = () => 0;

/** Any reaction but the last one, so every tap looks a little different. */
export function nextReaction(
  reactions: readonly string[],
  last: string | null,
  pick: () => number = Math.random,
): string {
  const choices = reactions.filter((reaction) => reaction !== last);
  return choices[Math.floor(pick() * choices.length)];
}

/** Shows the chosen art style's companion, or hides it for Classic or when companions are turned off. */
export function renderArtCompanion(style: ArtStyleId, show: boolean): void {
  button.hidden = !show || style === "classic";
  if (style === "classic" || style === shownStyle) return;
  const companion = ART_COMPANIONS[style];
  shownStyle = style;
  lastReaction = null;
  button.dataset.art = style;
  button.setAttribute("aria-label", companion.label);
  button.innerHTML = companion.markup;
}

function react(): void {
  if (shownStyle === null || shownStyle === "classic") return;
  const companion = ART_COMPANIONS[shownStyle];
  const reaction = nextReaction(companion.reactions, lastReaction, random);
  const word = button.querySelector(".art-word");
  if (companion.words !== undefined && word !== null) {
    word.textContent = nextReaction(companion.words, word.textContent, random);
  }
  lastReaction = reaction;
  button.querySelector(".art-bubble")?.remove();
  // Removing and re-adding the reaction restarts its animation, even when the same element reacts again.
  delete button.dataset.reaction;
  void button.offsetWidth;
  button.dataset.reaction = reaction;
  // Shape changes (such as the soft clock bending) are SVG animations that wait for their reaction's tap.
  for (const bend of button.querySelectorAll(`[data-on="${reaction}"]`)) {
    if ("beginElement" in bend && typeof bend.beginElement === "function") bend.beginElement();
  }
  if (reaction === "time") {
    const bubble = document.createElement("span");
    bubble.className = "art-bubble";
    bubble.textContent = `Today: ${formatShortDuration(todayFocusMs())}`;
    button.append(bubble);
  }
  window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(() => {
    delete button.dataset.reaction;
    button.querySelector(".art-bubble")?.remove();
  }, REACTION_MS);
}

/** `focusToday` gives today's total focus time for the "time" reaction. */
export function initArtCompanion(focusToday: () => number, pick: () => number = Math.random): void {
  todayFocusMs = focusToday;
  random = pick;
  button.addEventListener("click", react);
}
