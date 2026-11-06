import { type CompanionLook, lookColors } from "./companionLook";

/** The little things she does, one at a time. */
export const ACTIVITIES = ["watering", "baking", "reading", "laptop"] as const;
export type Activity = (typeof ACTIVITIES)[number];

/** How long she spends on each activity before moving on to another. */
export const ACTIVITY_MS = 3 * 60_000;
/** Matches the fade in style.css, so the drawing swaps while she's invisible. */
const FADE_MS = 600;

const layer = document.querySelector<HTMLDivElement>("#companion")!;

/** A different activity from the current one, so every change is visible. */
export function nextActivity(current: Activity | null, random: () => number = Math.random): Activity {
  const choices = ACTIVITIES.filter((activity) => activity !== current);
  return choices[Math.floor(random() * choices.length)];
}

/** Hair drawn behind the head and body: the long loose hair, the bob, and the ponytail. */
function backHair({ hairStyle, hairLength }: CompanionLook): string {
  const long = hairLength === "long";
  if (hairStyle === "loose") {
    return long
      ? `<path class="c-hair" d="M29 64 q-6 34 -3 56 h38 q3 -22 -3 -56z"/>`
      : `<path class="c-hair" d="M28 64 q-2 14 2 22 h30 q4 -8 2 -22z"/>`;
  }
  if (hairStyle === "ponytail") {
    return long
      ? `<path class="c-hair" d="M56 58 q20 8 12 46 q-4 -20 -14 -34z"/>`
      : `<path class="c-hair" d="M56 58 q16 4 12 20 q-6 -8 -14 -10z"/>`;
  }
  return `<circle class="c-hair" cx="45" cy="${long ? 50 : 53}" r="${long ? 10 : 7}"/>`;
}

/** The hair over her forehead, different for each hairstyle. */
const BANGS: Record<CompanionLook["hairStyle"], string> = {
  // Swept to one side, longer on her left.
  bun: "M30 68 a15 15 0 0 1 30 0 c-8 -2 -16 -4 -22 -9 c-2 4 -5 7 -8 9z",
  // Parted in the middle.
  ponytail: "M30 68 a15 15 0 0 1 30 0 c-6 -6 -12 -2 -15 -6 c-4 5 -9 2 -15 6z",
  // Cut straight across.
  loose: "M30 69 a15 15 0 0 1 30 0 q-1 -3 -2 -4 h-26 q-1 1 -2 4z",
};

function face({ hairStyle }: CompanionLook): string {
  return `
  <circle class="c-skin" cx="45" cy="70" r="15"/>
  <path class="c-hair c-bangs" d="${BANGS[hairStyle]}"/>
  <g class="eyes"><circle cx="40" cy="72" r="1.6"/><circle cx="50" cy="72" r="1.6"/></g>
  <circle class="cheek" cx="36" cy="77" r="2.6"/><circle class="cheek" cx="54" cy="77" r="2.6"/>
  <path class="mouth" d="M43 79 q2 2 4 0"/>`;
}

/** Her clothes and legs; the top or dress is in the chosen color, and pants or a skirt in a deeper shade of it. */
const OUTFIT_SHAPES: Record<CompanionLook["outfitStyle"], string> = {
  dress: `
    <path class="c-outfit" d="M29 90 h32 l7 52 h-46z"/>
    <rect class="legs" x="34" y="142" width="7" height="14" rx="2"/>
    <rect class="legs" x="49" y="142" width="7" height="14" rx="2"/>`,
  pants: `
    <path class="c-bottom" d="M28 116 h34 l1 38 h-12 l-6 -26 l-6 26 h-12z"/>
    <path class="c-outfit" d="M29 90 h32 l3 28 h-38z"/>
    <rect class="legs" x="31" y="153" width="11" height="4" rx="2"/>
    <rect class="legs" x="48" y="153" width="11" height="4" rx="2"/>`,
  skirt: `
    <rect class="legs" x="34" y="134" width="7" height="22" rx="2"/>
    <rect class="legs" x="49" y="134" width="7" height="22" rx="2"/>
    <path class="c-bottom" d="M27 115 h36 l6 24 h-48z"/>
    <path class="c-outfit" d="M29 90 h32 l3 28 h-38z"/>`,
};

/** Each activity's props and arms, drawn over her body. */
const SCENES: Record<Activity, string> = {
  watering: `
      <rect class="prop-pot" x="90" y="130" width="26" height="22" rx="3"/>
      <path class="stem" d="M103 130 c-5 -14 -12 -18 -16 -22 M103 130 c3 -16 10 -22 16 -26 M103 130 v-22"/>
      <ellipse class="leaf" cx="86" cy="107" rx="6" ry="3"/><ellipse class="leaf" cx="119" cy="103" rx="6" ry="3"/>
      <ellipse class="leaf" cx="103" cy="106" rx="3" ry="5"/>
      <g class="can">
        <rect class="prop-accent" x="60" y="92" width="16" height="12" rx="2"/>
        <path class="spout" d="M76 96 l11 -6"/>
        <path class="arm" d="M57 93 l5 3"/>
      </g>
      <circle class="drop" cx="89" cy="92" r="1.8"/>
      <circle class="drop" cx="91" cy="92" r="1.8" style="animation-delay: 0.45s"/>
      <circle class="drop" cx="88" cy="92" r="1.8" style="animation-delay: 0.9s"/>`,
  baking: `
      <rect class="apron" x="33" y="98" width="24" height="32" rx="3"/>
      <rect class="prop-soft" x="78" y="120" width="52" height="4" rx="2"/>
      <circle class="cookie" cx="89" cy="116" r="5"/><circle class="cookie" cx="103" cy="116" r="5"/>
      <circle class="cookie" cx="117" cy="116" r="5"/>
      <circle class="chip" cx="88" cy="115" r="1"/><circle class="chip" cx="104" cy="117" r="1"/>
      <circle class="chip" cx="117" cy="114" r="1"/>
      <g class="spoon"><path class="spoon-handle" d="M62 106 l9 -20"/><path class="arm" d="M57 94 l13 -6"/></g>
      <path class="prop-bowl" d="M44 102 h34 a17 14 0 0 1 -34 0z"/>`,
  reading: `
      <path class="arm" d="M31 94 l-5 14"/><path class="arm" d="M59 94 l5 14"/>
      <path class="prop-page" d="M45 104 l-21 -6 v21 l21 6z"/>
      <path class="prop-page" d="M45 104 l21 -6 v21 l-21 6z"/>
      <path class="page-lines" d="M28 104 l13 3 M28 110 l13 3 M49 107 l13 -3 M49 113 l13 -3"/>
      <path class="prop-page page" d="M45 104 l21 -6 v21 l-21 6z"/>`,
  laptop: `
      <rect class="prop-soft" x="54" y="126" width="80" height="6" rx="3"/>
      <rect class="prop-soft" x="60" y="132" width="5" height="22"/><rect class="prop-soft" x="122" y="132" width="5" height="22"/>
      <path class="prop-laptop" d="M82 124 l8 -24 h30 l-8 24z"/>
      <circle class="screen" cx="101" cy="112" r="3"/>
      <rect class="prop-keys" x="70" y="122" width="44" height="4" rx="2"/>
      <g class="hands"><path class="arm" d="M58 96 l18 22"/></g>`,
};

export function companionMarkup(activity: Activity, look: CompanionLook): string {
  return `<svg viewBox="0 0 140 160" aria-hidden="true" data-activity="${activity}" data-outfit="${look.outfitStyle}">
    <g class="figure">${backHair(look)}${OUTFIT_SHAPES[look.outfitStyle]}${face(look)}</g>
    ${SCENES[activity]}
  </svg>`;
}

let activity: Activity = nextActivity(null);
let look: CompanionLook | null = null;

function draw(): void {
  if (look === null) return;
  const colors = lookColors(look);
  layer.style.setProperty("--hair", colors.hair);
  layer.style.setProperty("--skin", colors.skin);
  layer.style.setProperty("--outfit", colors.outfit);
  layer.innerHTML = companionMarkup(activity, look);
}

/** Shows or hides her and redraws her with the chosen look. */
export function renderCompanion(show: boolean, newLook: CompanionLook): void {
  layer.hidden = !show;
  look = newLook;
  draw();
}

/** Every few minutes she fades out, picks up something else, and fades back in. */
export function initCompanion(): void {
  window.setInterval(() => {
    if (layer.hidden) return;
    layer.classList.add("switching");
    window.setTimeout(() => {
      activity = nextActivity(activity);
      draw();
      layer.classList.remove("switching");
    }, FADE_MS);
  }, ACTIVITY_MS);
}
