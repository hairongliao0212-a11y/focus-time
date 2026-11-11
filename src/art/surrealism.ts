/**
 * Surrealism: a golden-hour dream landscape. Long streaked clouds drift over a still strip of sea, stone stairs float
 * up into a cloud, a bare lone tree stands on a stone ledge, an empty arcade throws long shadows across the sand,
 * and a door stands open onto more sky.
 * Original drawings in the spirit of the movement. Everything is shaded by a low sun on the right rather than
 * outlined, and the colors come from surrealism.css, so the night version only changes colors (and shows stars).
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** Long, soft streaks of cloud lit gold from below: where each sits (share of the screen) and how slowly it drifts. */
const STREAKS = [
  { left: -4, top: 9, width: 46, seconds: 140 },
  { left: 52, top: 17, width: 40, seconds: 170 },
  { left: 18, top: 29, width: 34, seconds: 155 },
  { left: 64, top: 38, width: 30, seconds: 185 },
];

function streak({ left, top, width, seconds }: (typeof STREAKS)[number], index: number): string {
  return `<svg class="sur-streak" viewBox="0 0 300 40" preserveAspectRatio="none" style="left:${left}vw;top:${top}vh;width:${width}vw;animation-duration:${seconds}s;animation-delay:-${index * 23}s">
    <ellipse cx="150" cy="22" rx="146" ry="7"/><ellipse cx="110" cy="16" rx="84" ry="6"/><ellipse cx="200" cy="26" rx="70" ry="5"/>
  </svg>`;
}

/** Stars only show at night; their places are fixed so they don't jump around between visits. */
const STARS = [
  [8, 6],
  [18, 22],
  [27, 9],
  [41, 4],
  [49, 18],
  [58, 7],
  [66, 26],
  [74, 11],
  [88, 20],
  [93, 5],
  [12, 38],
  [86, 36],
];

/** A bare, twisted lone tree on a stone ledge; bark and stone are dark on the left and lit by the sun on the right. */
const TREE = `
  <svg class="sur-tree" viewBox="0 0 200 220">
    <path class="sur-long-shadow" d="M36 200L-160 238V228L44 194Z"/>
    <path class="sur-stone-top" d="M14 178L168 170L190 180L34 190Z"/>
    <path class="sur-stone-front" d="M34 190L190 180V206L34 216Z"/>
    <path class="sur-stone-side" d="M14 178L34 190V216L14 202Z"/>
    <g class="sur-bark">
      <path d="M92 177C96 150 84 132 90 112C94 98 104 92 100 76L106 76C110 94 100 102 98 116C94 134 106 152 104 177Z"/>
      <path d="M94 112C80 100 62 92 44 80C34 74 24 76 18 74C26 70 38 70 48 76C64 86 82 96 98 104Z"/>
      <path d="M100 92C114 80 130 74 150 58C158 52 166 50 172 46C168 54 158 58 152 64C134 80 118 88 104 98Z"/>
      <path d="M102 78C100 60 108 44 104 26C110 40 108 60 106 78Z"/>
      <path d="M60 90C56 76 60 64 56 54C62 64 64 78 64 90Z"/>
      <path d="M140 66C140 54 146 46 146 36C150 46 146 56 144 66Z"/>
    </g>
  </svg>`;

/**
 * An empty arcade seen at an angle: its arches shrink toward the horizon on the left. The sunlit end faces right,
 * the long front falls into soft shade, and the arches are dark openings.
 */
function arcade(): string {
  const arches = [0.1, 0.27, 0.43, 0.58, 0.72, 0.86].map((t) => {
    const x = 20 + 280 * t;
    const top = 92 - 62 * t;
    const bottom = 128 + 22 * t;
    const height = bottom - top;
    const halfWidth = height * 0.17;
    const spring = top + height * 0.42;
    return `M${round(x - halfWidth)} ${round(bottom - 2)}V${round(spring)}A${round(halfWidth)} ${round(halfWidth)} 0 0 1 ${round(x + halfWidth)} ${round(spring)}V${round(bottom - 2)}Z`;
  });
  return `
  <svg class="sur-arcade" viewBox="0 0 330 180">
    <path class="sur-long-shadow" d="M20 128L300 150L236 182L-80 158Z"/>
    <path class="sur-arcade-front" d="M20 92L300 30V150L20 128Z"/>
    <path class="sur-arcade-cornice" d="M18 88L300 22L300 30L20 92Z"/>
    <path class="sur-arcade-end" d="M300 22L322 30V152L300 150Z"/>
    <path class="sur-arch" d="${arches.join("")}"/>
  </svg>`;
}

/**
 * Stone stairs floating in the sky, climbing toward the sun and vanishing into a cloud. Each step's top and sunlit
 * right side catch the light, its front falls into soft shade, and the broken underside shows nothing holds them up.
 */
function floatingStairs(): string {
  const width = 24;
  const rise = 10;
  const depth = [7, -5];
  const steps = Array.from({ length: 7 }, (_, i) => {
    const [x, y] = [10 + i * 16, 100 - i * 12];
    const [dx, dy] = depth;
    return `
      <path class="sur-step-front" d="M${x} ${y}H${x + width}V${y + rise}H${x}Z"/>
      <path class="sur-step-top" d="M${x} ${y}H${x + width}L${x + width + dx} ${y + dy}H${x + dx}Z"/>
      <path class="sur-step-side" d="M${x + width} ${y}L${x + width + dx} ${y + dy}V${y + dy + rise}L${x + width} ${y + rise}Z"/>`;
  });
  return `
  <svg class="sur-stairs" viewBox="0 0 170 130">
    <path class="sur-step-under" d="M10 110L20 118L16 124L28 121L130 47V36L106 38Z"/>
    ${steps.join("")}
    <ellipse class="sur-stairs-cloud" cx="128" cy="26" rx="40" ry="9"/>
    <ellipse class="sur-stairs-cloud" cx="146" cy="31" rx="26" ry="6"/>
  </svg>`;
}

/** A door standing alone on the sand, open onto a brighter piece of sky. */
const DOOR = `
  <svg class="sur-door" viewBox="0 0 120 130">
    <path class="sur-long-shadow" d="M14 118L-60 134V128L20 114Z"/>
    <rect class="sur-door-frame" x="14" y="8" width="44" height="110"/>
    <rect class="sur-door-opening" x="20" y="14" width="32" height="104"/>
    <path class="sur-door-leaf" d="M58 8L80 18V126L58 118Z"/>
    <circle class="sur-door-knob" cx="75" cy="72" r="2.2"/>
  </svg>`;

/** The scenery, back to front: sky and sun, clouds, hills, sea, sand, then the tree, arcade and door. */
export function surrealismScene(): string {
  const stars = STARS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.35"/>`).join("");
  return `<div class="sur-scene">
    <svg class="sur-defs" width="0" height="0" aria-hidden="true"><defs>
      <linearGradient id="sur-streak-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--cloud-lit)"/><stop offset="1" style="stop-color:var(--cloud-shade)"/>
      </linearGradient>
      <linearGradient id="sur-bark-light" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style="stop-color:var(--trunk)"/><stop offset="0.6" style="stop-color:var(--trunk)"/><stop offset="1" style="stop-color:var(--trunk-lit)"/>
      </linearGradient>
      <linearGradient id="sur-front-light" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style="stop-color:var(--stone-shade)"/><stop offset="1" style="stop-color:var(--stone-face)"/>
      </linearGradient>
    </defs></svg>
    <svg class="sur-stars" viewBox="0 0 100 45" preserveAspectRatio="none">${stars}</svg>
    <div class="sur-sun"></div>
    ${STREAKS.map(streak).join("")}
    <svg class="sur-hills" viewBox="0 0 400 40" preserveAspectRatio="none">
      <path class="sur-hill-shade" d="M0 40V30C30 24 52 18 80 22C110 26 128 12 160 14C196 16 214 28 250 26C286 24 304 10 340 12C366 14 384 22 400 20V40Z"/>
      <path class="sur-hill" d="M0 40V34C40 30 70 28 100 31C140 35 170 26 210 28C250 30 280 34 320 30C350 27 380 30 400 29V40Z"/>
    </svg>
    ${floatingStairs()}
    <div class="sur-sea"></div>
    <div class="sur-sand"></div>
    ${TREE}
    ${arcade()}
    ${DOOR}
  </div>`;
}

/**
 * The soft pocket watch's outline: its rim lies on top of the branch, and below the branch (y > 52) it hangs down to
 * a soft point. `sway` moves the hanging part sideways and `stretch` lengthens it; points lower down the drape move
 * more, the way soft material hangs. Every shape has the same points, so the browser can blend smoothly between them.
 */
const WATCH_POINTS = [
  [30, 52],
  [30, 36],
  [92, 30],
  [104, 46],
  [110, 56],
  [104, 74],
  [96, 86],
  [92, 94],
  [86, 100],
  [80, 98],
  [74, 96],
  [74, 84],
  [66, 80],
  [58, 76],
  [46, 74],
  [38, 66],
  [33, 62],
  [30, 58],
  [30, 52],
];

const BRANCH_TOP = 52;
const DRAPE_LENGTH = 46;
/** How far the drape hangs at rest compared with the outline above, so the watch pours well over the branch. */
const HANG = 1.25;

/** Where a point of the watch ends up when the drape sways and stretches. */
function drapePoint([x, y]: number[], sway = 0, stretch = 1): [number, number] {
  if (y <= BRANCH_TOP) return [x, y];
  const depth = (y - BRANCH_TOP) / DRAPE_LENGTH;
  return [round(x + sway * depth), round(BRANCH_TOP + (y - BRANCH_TOP) * stretch * HANG)];
}

function watchShape(sway = 0, stretch = 1): string {
  const [start, ...curves] = WATCH_POINTS.map((point) => drapePoint(point, sway, stretch).join(" "));
  const segments = [];
  for (let i = 0; i < curves.length; i += 3) segments.push(`C${curves[i]} ${curves[i + 1]} ${curves[i + 2]}`);
  return `M${start} ${segments.join(" ")}Z`;
}

/** A bending reaction: each step's sway and stretch of the drape, and its timing for SVG's spline animation. */
interface Bend {
  reaction: string;
  dur: string;
  steps: [sway: number, stretch: number][];
  keyTimes: string;
  keySplines: string;
}

/** Thick honey: the drape stretches slowly, holds while the drop lets go, springs back a little short, then settles. */
const DRIP: Bend = {
  reaction: "drip",
  dur: "2.6s",
  steps: [
    [0, 1],
    [1.5, 1.3],
    [2, 1.36],
    [0, 0.9],
    [0, 1],
  ],
  keyTimes: "0;0.45;0.62;0.82;1",
  keySplines: "0.45 0 0.55 1;0.4 0 0.6 1;0.25 0.1 0.25 1;0.4 0 0.4 1",
};

/** Jelly: the drape sways side to side, each swing smaller than the last. */
const WOBBLE: Bend = {
  reaction: "wobble",
  dur: "1.8s",
  steps: [
    [0, 1],
    [7, 1],
    [-5, 1],
    [3, 1],
    [-1.5, 1],
    [0, 1],
  ],
  keyTimes: "0;0.18;0.4;0.6;0.8;1",
  keySplines: "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1",
};

const BENDS = [DRIP, WOBBLE];

/** An SVG animation that waits for its reaction's tap (see artCompanion.ts). */
function bendAnimation(tag: string, attribute: string, bend: Bend, values: string[], extra = ""): string {
  return `<${tag} data-on="${bend.reaction}" attributeName="${attribute}" ${extra} begin="indefinite" dur="${bend.dur}" calcMode="spline" values="${values.join(";")}" keyTimes="${bend.keyTimes}" keySplines="${bend.keySplines}"/>`;
}

/** The outline's animations: the soft watch reshapes through each step of every bend. */
function bends(): string {
  return BENDS.map((bend) =>
    bendAnimation(
      "animate",
      "d",
      bend,
      bend.steps.map(([sway, stretch]) => watchShape(sway, stretch)),
    ),
  ).join("");
}

/** The VI sits on the drape, and the drop forms at its lowest point; both move with the soft face. */
const SIX_ON_FACE = [76, 84];
const TIP_ON_FACE = [80, 98];
const SIX = drapePoint(SIX_ON_FACE);
const TIP = drapePoint(TIP_ON_FACE);

/** The VI follows the drape through every bend, so it never slides off the soft face. */
function sixFollows(): string {
  return BENDS.map((bend) =>
    bendAnimation(
      "animateTransform",
      "transform",
      bend,
      bend.steps.map(([sway, stretch]) => {
        const [x, y] = drapePoint(SIX_ON_FACE, sway, stretch);
        return `${round(x - SIX[0])} ${round(y - SIX[1])}`;
      }),
      'type="translate"',
    ),
  ).join("");
}

/** The drop's height: it rides down with the stretching tip, lets go, and falls out of sight. */
function dropFall(): string {
  const tipHeights = DRIP.steps.slice(0, 3).map(([sway, stretch]) => drapePoint(TIP_ON_FACE, sway, stretch)[1]);
  const fallen = tipHeights[2] + 50;
  return [...tipHeights, fallen, fallen].join(";");
}

/**
 * The melting clock: a soft gold pocket watch with its crown and ring, draped over a bare branch. Tapping it spins
 * or rewinds its hands, makes it drip or wobble, or shows today's focus time.
 */
export const MELTING_CLOCK = {
  label: "Melting clock: tap it",
  reactions: ["spin", "rewind", "drip", "wobble", "time"],
  markup: `
    <svg viewBox="0 0 150 140" aria-hidden="true">
      <defs>
        <radialGradient id="sur-watch-face" cx="45%" cy="35%" r="70%">
          <stop offset="0" stop-color="#fdf7e6"/><stop offset="0.7" stop-color="#f0e3bf"/><stop offset="1" stop-color="#d9c594"/>
        </radialGradient>
        <linearGradient id="sur-watch-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f3d77f"/><stop offset="0.5" stop-color="#c39a3a"/><stop offset="1" stop-color="#8a6a22"/>
        </linearGradient>
        <linearGradient id="sur-watch-shade" gradientUnits="userSpaceOnUse" x1="0" y1="34" x2="0" y2="112">
          <stop offset="0" stop-color="#6e5020" stop-opacity="0"/>
          <stop offset="0.24" stop-color="#6e5020" stop-opacity="0.04"/>
          <stop offset="0.34" stop-color="#6e5020" stop-opacity="0.2"/>
          <stop offset="0.5" stop-color="#6e5020" stop-opacity="0.07"/>
          <stop offset="1" stop-color="#6e5020" stop-opacity="0.22"/>
        </linearGradient>
        <linearGradient id="sur-branch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8f6c4a"/><stop offset="1" stop-color="#5a3f29"/>
        </linearGradient>
      </defs>
      <path class="watch-branch" d="M0 62C30 58 72 57 118 50C126 49 132 46 138 42L139 46C131 52 122 55 112 57C78 63 40 68 0 71Z"/>
      <path class="watch-twig" d="M112 54C118 45 121 37 128 29M124 38C129 36 133 36 137 33"/>
      <g class="watch-crown" transform="rotate(-6 61 30)">
        <circle cx="61" cy="23" r="5"/>
        <rect x="57" y="27" width="8" height="6" rx="1.5"/>
      </g>
      <path class="watch-face" d="${watchShape()}">${bends()}</path>
      <path class="watch-shade" d="${watchShape()}">${bends()}</path>
      <path class="watch-rim" d="${watchShape()}">${bends()}</path>
      <g class="watch-numerals">
        <text x="63" y="41">XII</text>
        <text x="90" y="54" transform="rotate(12 90 54)">III</text>
        <text x="39" y="57" transform="rotate(-10 39 57)">IX</text>
        <g><text x="${SIX[0]}" y="${SIX[1]}" transform="rotate(14 ${SIX[0]} ${SIX[1]})">VI</text>
          ${sixFollows()}
        </g>
      </g>
      <g class="clock-hands">
        <path class="clock-hand" d="M63 49L55 43"/>
        <path class="clock-hand clock-hand-minute" d="M63 49L77 54"/>
      </g>
      <circle class="clock-pin" cx="63" cy="49" r="2"/>
      <ellipse class="clock-drop" cx="${TIP[0]}" cy="${TIP[1]}" rx="2.6" ry="2.6" opacity="0">
        <animate data-on="drip" attributeName="opacity" begin="indefinite" dur="${DRIP.dur}" values="0;0;1;1;0" keyTimes="0;0.4;0.45;0.85;1"/>
        <animate data-on="drip" attributeName="cy" begin="indefinite" dur="${DRIP.dur}" calcMode="spline" values="${dropFall()}" keyTimes="0;0.45;0.62;0.88;1" keySplines="0.45 0 0.55 1;0.4 0 0.6 1;0.55 0 1 1;0 0 1 1"/>
        <animate data-on="drip" attributeName="ry" begin="indefinite" dur="${DRIP.dur}" values="2.6;2.6;4.2;3;3" keyTimes="0;0.45;0.62;0.7;1"/>
      </ellipse>
    </svg>`,
} as const;
