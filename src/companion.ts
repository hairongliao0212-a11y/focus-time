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

const LOOSE_LONG = `<path class="c-hair" d="M29 64 q-6 34 -3 56 h38 q3 -22 -3 -56z"/>`;
const LOOSE_SHORT = `<path class="c-hair" d="M28 64 q-2 14 2 22 h30 q4 -8 2 -22z"/>`;

/** A circle of hair, for buns and curls. */
const curl = (cx: number, cy: number, r: number) => `<circle class="c-hair" cx="${cx}" cy="${cy}" r="${r}"/>`;

/** One braid hanging from the side of her head at x, as a chain of plaits with a tie at the end. */
function braid(x: number, long: boolean): string {
  const plaits = long ? [79, 86, 93, 100] : [79, 86];
  const end = plaits[plaits.length - 1] + 5;
  return `${plaits.map((y) => `<ellipse class="c-hair" cx="${x}" cy="${y}" rx="3.6" ry="4.2"/>`).join("")}
    <circle class="c-tie" cx="${x}" cy="${end}" r="1.8"/>`;
}

/** Hair drawn behind her head and body, for each hairstyle; `long` is the chosen hair length. */
const BACK_HAIR: Record<CompanionLook["hairStyle"], (long: boolean) => string> = {
  bun: (long) => curl(45, long ? 50 : 53, long ? 10 : 7),
  ponytail: (long) =>
    long
      ? `<path class="c-hair" d="M56 58 q20 8 12 46 q-4 -20 -14 -34z"/>`
      : `<path class="c-hair" d="M56 58 q16 4 12 20 q-6 -8 -14 -10z"/>`,
  loose: (long) => (long ? LOOSE_LONG : LOOSE_SHORT),
  braids: () => "",
  twinBuns: (long) => curl(33, 57, long ? 7 : 5.5) + curl(57, 57, long ? 7 : 5.5),
  // Curled in under her chin; long makes it a little longer.
  bob: (long) =>
    `<path class="c-hair" d="M29 62 q-4 ${long ? 20 : 14} -1 ${long ? 28 : 22} q2 3 6 2 h22 q4 1 6 -2 q3 -8 -1 ${long ? -28 : -22}z"/>`,
  // Tied at the top of her head, arching over and falling down the back.
  highPonytail: (long) =>
    long
      ? `<path class="c-hair" d="M48 56 q8 -12 18 -6 q8 6 4 30 q-4 -16 -14 -18z"/>`
      : `<path class="c-hair" d="M48 56 q8 -12 18 -6 q6 5 2 18 q-4 -10 -12 -10z"/>`,
  // Tied high on each side and sticking out.
  twinTails: (long) =>
    long
      ? `<path class="c-hair" d="M32 60 q-16 4 -16 34 q6 -16 15 -22z"/><path class="c-hair" d="M58 60 q16 4 16 34 q-6 -16 -15 -22z"/>`
      : `<path class="c-hair" d="M32 60 q-14 2 -16 22 q6 -8 14 -12z"/><path class="c-hair" d="M58 60 q14 2 16 22 q-6 -8 -14 -12z"/>`,
  // A cloud of curls around her head; long adds curls down to her shoulders.
  curly: (long) =>
    [
      curl(45, 53, 10),
      curl(34, 56, 8),
      curl(56, 56, 8),
      curl(29, 66, 7),
      curl(61, 66, 7),
      curl(29, 77, 6.5),
      curl(61, 77, 6.5),
      ...(long ? [curl(30, 88, 6.5), curl(60, 88, 6.5), curl(32, 98, 6), curl(58, 98, 6)] : []),
    ].join(""),
  halfUp: (long) => (long ? LOOSE_LONG : LOOSE_SHORT) + curl(45, 54, 5.5),
  // Starts at the crown, a little fuller than her head, falls close to her face, and waves from the chin down.
  waves: (long) =>
    long
      ? `<path class="c-hair" d="M45 51 a18 18 0 0 0 -18 18 q2 10 -4 17 q-6 9 -1 17 q5 8 -3 16 q6.25 5 12.5 0 q6.25 5 12.5 0 q6.25 5 12.5 0 q6.25 5 12.5 0 q-7 -8 -2 -16 q5 -8 -1 -17 q-6 -7 -4 -17 a18 18 0 0 0 -18 -18z"/>`
      : `<path class="c-hair" d="M45 51 a18 18 0 0 0 -18 18 q2 10 -4 17 q-5 5 -1 9 q5.75 4 11.5 0 q5.75 4 11.5 0 q5.75 4 11.5 0 q5.75 4 11.5 0 q4 -4 -1 -9 q-6 -7 -4 -17 a18 18 0 0 0 -18 -18z"/>`,
};

/** Hair that hangs in front of her shoulders, drawn over her clothes. */
function frontHair({ hairStyle, hairLength }: CompanionLook): string {
  const long = hairLength === "long";
  return hairStyle === "braids" ? braid(31, long) + braid(59, long) : "";
}

const SIDE_SWEPT = "M30 68 a15 15 0 0 1 30 0 c-8 -2 -16 -4 -22 -9 c-2 4 -5 7 -8 9z";
const MIDDLE_PART = "M30 68 a15 15 0 0 1 30 0 c-6 -6 -12 -2 -15 -6 c-4 5 -9 2 -15 6z";
const STRAIGHT_ACROSS = "M30 69 a15 15 0 0 1 30 0 q-1 -3 -2 -4 h-26 q-1 1 -2 4z";

/** The hair over her forehead, for each hairstyle. */
const BANGS: Record<CompanionLook["hairStyle"], string> = {
  bun: SIDE_SWEPT,
  ponytail: MIDDLE_PART,
  loose: STRAIGHT_ACROSS,
  braids: MIDDLE_PART,
  twinBuns: STRAIGHT_ACROSS,
  // Swept the other way from the bun's.
  bob: "M60 68 a15 15 0 0 0 -30 0 c8 -2 16 -4 22 -9 c2 4 5 7 8 9z",
  // Swept back, so her forehead shows.
  highPonytail: "M30 66 a15 15 0 0 1 30 0 q-15 -6 -30 0z",
  twinTails: STRAIGHT_ACROSS,
  // Little curls along the edge.
  curly: "M30 68 a15 15 0 0 1 30 0 q-2.5 -4 -5 0 q-2.5 -4 -5 0 q-2.5 -4 -5 0 q-2.5 -4 -5 0 q-2.5 -4 -5 0 q-2.5 -4 -5 0z",
  halfUp: SIDE_SWEPT,
  // A deep side part falling in one soft wave.
  waves: "M30 68 a15 15 0 0 1 30 0 c-4 -3 -8 -4 -12 -9 c-4 6 -12 6 -18 9z",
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
    <g class="figure">${BACK_HAIR[look.hairStyle](look.hairLength === "long")}${OUTFIT_SHAPES[look.outfitStyle]}${face(look)}${frontHair(look)}</g>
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
