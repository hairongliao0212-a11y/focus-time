/**
 * Art Nouveau: warm printed paper framed like a poster. Whiplash vines with irises climb the edges, a frieze of tall
 * lilies runs along the bottom, and on a wide screen Alphonse Mucha's "Rêverie" fills the right of the page. The vines
 * and lilies are original drawings in the spirit of the movement: soft painted fills with fine gold contour lines.
 * Colors come from artNouveau.css, so the night version only changes colors.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** The three mosaic colors, taken in turn so neighboring tiles always differ. */
const TILE_COLORS = ["an-tile-gold", "an-tile-teal", "an-tile-gold", "an-tile-rose"];

/**
 * Alphonse Mucha's "Rêverie" (1897), a public-domain painting, filling the right of the page and fading into the paper
 * toward the tasks, toned to the theme's colors. The image comes from Wikimedia Commons; see the README.
 */
function painting(): string {
  return `
  <figure class="an-painting">
    <img src="${import.meta.env.BASE_URL}art/mucha-reverie.jpg" alt="" />
    <figcaption>Alphonse Mucha · Rêverie · 1897</figcaption>
  </figure>`;
}

/** A pointed leaf, `length` long, starting at the origin and pointing right. */
function leaf(length: number, width: number): string {
  return `M0 0C${round(length * 0.3)} ${-width} ${round(length * 0.7)} ${round(-width * 0.8)} ${length} 0C${round(length * 0.7)} ${round(width * 0.5)} ${round(length * 0.3)} ${round(width * 0.7)} 0 0Z`;
}

/** An iris seen from the side: three falling petals and three upright ones, centered on the origin. */
/**
 * Petals in layers, as Mucha colors them: the petals in their own color, then smaller copies of them in a deeper tone
 * near where they meet, softened so each petal shades from its heart outward with no visible line. `(x, y)` is where
 * the petals meet.
 */
function withHeart(petals: string, x: number, y: number, scale = 0.55): string {
  const layer = (classes: string, size: number) =>
    `<g class="${classes}" transform="translate(${x} ${y}) scale(${size}) translate(${-x} ${-y})">${petals}</g>`;
  // A softer, fainter middle layer between the heart and the edge, so the color fades outward without a visible line.
  return `${petals}${layer("an-petal-heart an-petal-heart-soft", round(scale + (1 - scale) * 0.55))}${layer("an-petal-heart", scale)}`;
}

/** A leaf deeper in color near its stalk and lighter toward its tip, at (x, y) and turned by `angle`. */
function shadedLeaf(x: number, y: number, angle: number, length: number, width: number): string {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">${withHeart(`<path class="an-leaf" d="${leaf(length, width)}"/>`, 0, 0, 0.5)}</g>`;
}

const IRIS_PETALS = `
  <path class="an-petal an-petal-dark" d="M0 0C-14 2-22 14-18 26C-10 20-4 10 0 0Z"/>
  <path class="an-petal an-petal-dark" d="M0 0C14 2 22 14 18 26C10 20 4 10 0 0Z"/>
  <path class="an-petal" d="M0 0C-8-10-6-26 0-34C6-26 8-10 0 0Z"/>
  <path class="an-petal an-petal-lit" d="M0 0C-10-6-20-14-20-24C-12-20-4-12 0 0Z"/>
  <path class="an-petal an-petal-lit" d="M0 0C10-6 20-14 20-24C12-20 4-12 0 0Z"/>`;

/** An iris: its petals shaded from the heart outward, fine veins down each one, and a gold heart. */
const IRIS = `${withHeart(IRIS_PETALS, 0, 0)}
  <path class="an-petal-vein" d="M0 2L-13 21M0 2L13 21M0-4L0-27M-2-3L-15-19M2-3L15-19"/>
  <circle class="an-heart" cx="0" cy="2" r="2.6"/>`;

/** Where slim leaves grow along the vine, how big they are, and which way they point. */
const VINE_LEAVES = [
  [44, 760, 34, 7, -160],
  [36, 730, 26, 6, -30],
  [52, 690, 40, 8, -150],
  [40, 640, 24, 5, -170],
  [74, 590, 30, 6, -5],
  [58, 650, 30, 6, -20],
  [66, 610, 44, 9, -30],
  [52, 520, 38, 8, -160],
  [62, 480, 28, 6, -15],
  [86, 420, 42, 9, -20],
  [70, 330, 40, 8, -165],
  [84, 300, 26, 5, -10],
  [104, 250, 38, 8, -25],
  [96, 170, 34, 7, -160],
  [104, 120, 24, 5, -20],
  [46, 440, 28, 6, -150],
  [30, 360, 26, 5, -175],
  [48, 230, 26, 5, -10],
  [26, 190, 24, 5, -160],
  [116, 80, 22, 5, -30],
];

/**
 * Round flower discs like the ones ringing Mucha's "Rêverie": a ring of rounded petals, a cream center with fine rays,
 * and a coral heart. Where each sits along the vine, and its radius.
 */
const ROSETTES = [
  [34, 520, 12],
  [98, 300, 10],
  [30, 150, 9],
  [150, 400, 11],
  [118, 640, 10],
];

function rosette(x: number, y: number, radius: number): string {
  const petals = Array.from({ length: 12 }, (_, i) => {
    const angle = i * 30;
    return `<ellipse class="an-petal" cx="${x}" cy="${round(y - radius * 0.72)}" rx="${round(radius * 0.3)}" ry="${round(radius * 0.38)}" transform="rotate(${angle} ${x} ${y})"/>`;
  }).join("");
  const rays = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const [inner, outer] = [radius * 0.18, radius * 0.48];
    return `M${round(x + inner * Math.cos(angle))} ${round(y + inner * Math.sin(angle))}L${round(x + outer * Math.cos(angle))} ${round(y + outer * Math.sin(angle))}`;
  }).join("");
  const innerRing = Array.from({ length: 12 }, (_, i) => {
    const angle = i * 30 + 15;
    return `<ellipse class="an-petal an-rosette-inner" cx="${x}" cy="${round(y - radius * 0.5)}" rx="${round(radius * 0.2)}" ry="${round(radius * 0.26)}" transform="rotate(${angle} ${x} ${y})"/>`;
  }).join("");
  return `${petals}${innerRing}<circle class="an-rosette-center" cx="${x}" cy="${y}" r="${round(radius * 0.5)}"/><path class="an-rosette-rays" d="${rays}"/><circle class="an-bud" cx="${x}" cy="${y}" r="${round(radius * 0.16)}"/>`;
}

/** A drooping coral trumpet flower, hanging from (x, y), deeper in color toward its stem like the shade inside a tube. */
function trumpet(x: number, y: number, size: number): string {
  const s = size;
  return withHeart(trumpetShape(x, y, s), x, y);
}

function trumpetShape(x: number, y: number, s: number): string {
  const at = (dx: number, dy: number) => `${round(x + dx * s)} ${round(y + dy * s)}`;
  return `<path class="an-trumpet" d="M${x} ${y}C${at(-0.08, 0.4)} ${at(-0.2, 0.7)} ${at(-0.5, 1)}Q${at(-0.58, 1.16)} ${at(-0.3, 1.1)}Q${at(0, 1.22)} ${at(0.3, 1.1)}Q${at(0.58, 1.16)} ${at(0.5, 1)}C${at(0.2, 0.7)} ${at(0.08, 0.4)} ${x} ${y}Z"/>`;
}

/**
 * A spray of trumpet flowers like the orange ones in the painting: an arching stalk from the vine with flowers hanging
 * from it on short stems. `reach` is where the stalk ends, relative to its start.
 */
function trumpetSpray(x: number, y: number, reachX: number, reachY: number): string {
  const [endX, endY] = [x + reachX, y + reachY];
  const [controlX, controlY] = [x + reachX * 0.5, y + reachY - 30];
  const along = (t: number): [number, number] => [
    round((1 - t) ** 2 * x + 2 * (1 - t) * t * controlX + t ** 2 * endX),
    round((1 - t) ** 2 * y + 2 * (1 - t) * t * controlY + t ** 2 * endY),
  ];
  const flowers = [0.35, 0.6, 0.82, 1]
    .map((t, i) => {
      const [fx, fy] = along(t);
      return `<path class="an-tendril" d="M${fx} ${fy}L${fx} ${fy + 5}"/>${trumpet(fx, fy + 5, 12 - i)}`;
    })
    .join("");
  return `<path class="an-tendril" d="M${x} ${y}Q${controlX} ${controlY} ${endX} ${endY}"/>${flowers}`;
}

/** Tiny bell flowers hanging from fine stalks along the vine: where each stalk starts and where its bell hangs. */
const BELLS = [
  [60, 560, 78, 584],
  [80, 340, 100, 360],
  [96, 140, 76, 166],
  [52, 700, 32, 722],
  [104, 250, 124, 270],
];

/**
 * Two whiplash vines twining up the edge of the page, curling into tendrils and opening into irises, round flower
 * discs, sprays of trumpet flowers and bells. It's drawn for the left edge; the right edge mirrors it.
 */
function vine(side: "left" | "right"): string {
  const leaves = VINE_LEAVES.map(([x, y, length, width, angle]) => shadedLeaf(x, y, angle, length, width)).join("");
  const bells = BELLS.map(
    ([x, y, bellX, bellY]) => `
      <path class="an-tendril" d="M${x} ${y}C${x + (bellX - x) * 0.4} ${y - 6} ${bellX} ${bellY - 14} ${bellX} ${bellY - 4}"/>
      <path class="an-bell" d="M${bellX - 1.5} ${bellY - 5}C${bellX - 5} ${bellY - 4} ${bellX - 5} ${bellY + 3} ${bellX - 6} ${bellY + 6}Q${bellX - 4} ${bellY + 5} ${bellX - 2} ${bellY + 7}Q${bellX} ${bellY + 5} ${bellX + 2} ${bellY + 7}Q${bellX + 4} ${bellY + 5} ${bellX + 6} ${bellY + 6}C${bellX + 5} ${bellY + 3} ${bellX + 5} ${bellY - 4} ${bellX + 1.5} ${bellY - 5}Z"/>`,
  ).join("");
  // The view starts above the top iris, so its petals have room even when the window is tall and wide.
  return `
  <svg class="an-vine an-vine-${side}" viewBox="0 -60 200 860" preserveAspectRatio="xMidYMax meet">
    <path class="an-stem an-stem-fine" d="M60 800C90 720 30 650 50 580C70 510 20 470 40 400C60 320 10 280 30 210C44 160 20 120 40 80"/>
    <path class="an-stem" d="M40 800C10 700 90 640 60 560C30 480 110 430 80 340C55 260 120 220 96 140C86 100 110 70 130 50"/>
    <path class="an-tendril" d="M60 560C110 560 150 520 140 480C134 456 112 458 116 476M80 340C30 330 10 290 22 262C30 244 50 250 44 266M96 140C140 150 168 120 160 92C156 76 138 80 142 94M66 610C30 600 18 570 30 552C38 542 50 548 46 558M86 420C130 410 150 380 140 360C134 350 124 354 128 362"/>
    ${leaves}
    ${bells}
    ${trumpetSpray(60, 560, 70, 10)}
    ${trumpetSpray(80, 340, -60, 16)}
    ${trumpetSpray(96, 140, 60, 20)}
    ${trumpetSpray(50, 690, 64, 12)}
    ${ROSETTES.map(([x, y, radius]) => rosette(x, y, radius)).join("")}
    <g transform="translate(130 50) rotate(18) scale(0.8)">${IRIS}</g>
    <g transform="translate(150 470) rotate(-8) scale(0.62)">${IRIS}</g>
    <g transform="translate(24 262) rotate(-24) scale(0.55)">${IRIS}</g>
    <ellipse class="an-bud" cx="160" cy="92" rx="3.5" ry="7" transform="rotate(30 160 92)"/>
    <ellipse class="an-bud" cx="142" cy="480" rx="3" ry="6" transform="rotate(-20 142 480)"/>
    <ellipse class="an-bud" cx="44" cy="266" rx="2.6" ry="5" transform="rotate(-30 44 266)"/>
    <ellipse class="an-bud" cx="30" cy="552" rx="2.6" ry="5" transform="rotate(20 30 552)"/>
  </svg>`;
}

/** A mosaic border of tiny tiles along the very bottom, between two fine gold lines. */
function friezeMosaic(): string {
  const tiles = Array.from(
    { length: 100 },
    (_, i) => `<rect class="${TILE_COLORS[i % TILE_COLORS.length]}" x="${i * 10 + 1}" y="111" width="8" height="7"/>`,
  ).join("");
  return `<path class="an-mosaic-line" d="M0 109.5H1000M0 119.5H1000"/>${tiles}`;
}

/** A frieze of tall stylized lilies along the bottom of the page, like the border of a poster. */
function frieze(): string {
  const lilies = Array.from({ length: 11 }, (_, i) => {
    const x = 45 + i * 91;
    const height = 70 + ((i * 37) % 30);
    const top = 120 - height;
    return `
      <path class="an-frieze-stem" d="M${x} 120C${x - 4} ${top + 40} ${x + 4} ${top + 20} ${x} ${top + 8}"/>
      ${shadedLeaf(x, 112, -130, 30, 6)}
      ${shadedLeaf(x, 104, -55, 26, 5)}
      ${withHeart(
        `<path class="an-petal an-petal-lit" d="M${x} ${top + 8}C${x - 10} ${top + 4} ${x - 12} ${top - 8} ${x - 8} ${top - 14}C${x - 4} ${top - 6} ${x - 2} ${top} ${x} ${top + 8}Z"/>
      <path class="an-petal an-petal-lit" d="M${x} ${top + 8}C${x + 10} ${top + 4} ${x + 12} ${top - 8} ${x + 8} ${top - 14}C${x + 4} ${top - 6} ${x + 2} ${top} ${x} ${top + 8}Z"/>
      <path class="an-petal" d="M${x} ${top + 8}C${x - 4} ${top - 2} ${x - 3} ${top - 12} ${x} ${top - 18}C${x + 3} ${top - 12} ${x + 4} ${top - 2} ${x} ${top + 8}Z"/>`,
        x,
        top + 8,
      )}
      <path class="an-petal-vein" d="M${x} ${top + 6}L${x - 7} ${top - 9}M${x} ${top + 6}L${x + 7} ${top - 9}M${x} ${top + 6}L${x} ${top - 14}"/>`;
  }).join("");
  // Between the lilies, a round flower disc and a short spray of trumpet flowers take turns.
  const between = Array.from({ length: 10 }, (_, i) => {
    const x = 90 + i * 91;
    return i % 2 === 0 ? rosette(x, 98, 8) : trumpetSpray(x - 12, 86, 26, 4);
  }).join("");
  return `
  <svg class="an-frieze" viewBox="0 0 1000 120">
    ${between}
    ${lilies}
    <g class="an-frieze-mosaic">${friezeMosaic()}</g>
  </svg>`;
}

/** One corner of the poster frame: a whiplash curl ending in a bud, drawn for the top-left corner. */
const FRAME_CORNER = `
  <path class="an-corner-line" d="M2 70V18C2 9 9 2 18 2H70"/>
  <path class="an-corner-line" d="M8 70V22C8 14 14 8 22 8H70"/>
  <path class="an-corner-curl" d="M8 40C20 40 28 32 28 22C28 14 22 10 17 13C13 16 15 22 19 21"/>
  <path class="an-corner-curl" d="M40 8C40 20 32 28 22 28"/>
  <ellipse class="an-bud" cx="44" cy="20" rx="2.6" ry="5" transform="rotate(-50 44 20)"/>
  <ellipse class="an-bud" cx="20" cy="44" rx="2.6" ry="5" transform="rotate(-40 20 44)"/>`;

/** A fine double gold border around the whole page, like a printed poster's, with curling corners. */
function posterFrame(): string {
  const corners = ["top-left", "top-right", "bottom-right", "bottom-left"]
    .map((corner) => `<svg class="an-corner an-corner-${corner}" viewBox="0 0 72 72">${FRAME_CORNER}</svg>`)
    .join("");
  return `<div class="an-frame"></div>${corners}`;
}

/** The scenery, back to front: patterned paper, vines on both edges, the frieze, the painting, then the poster frame. */
export function artNouveauScene(): string {
  return `<div class="an-scene">
    <div class="an-window"><div class="an-window-glass"></div></div>
    <div class="an-mosaic-strip an-mosaic-strip-left"></div>
    <div class="an-mosaic-strip an-mosaic-strip-right"></div>
    ${vine("left")}
    ${vine("right")}
    ${frieze()}
    ${painting()}
    ${posterFrame()}
  </div>`;
}

/** One wing, drawn for the right side from its root at the origin; the left side mirrors it. */
function wing(tipX: number, tipY: number, width: number): string {
  const midX = round(tipX * 0.55);
  const midY = round(tipY * 0.55);
  return `M0 0C${midX} ${round(midY - width)} ${round(tipX - 6)} ${round(tipY - width * 0.6)} ${tipX} ${tipY}C${round(tipX - 4)} ${round(tipY + width * 0.7)} ${midX} ${round(midY + width * 0.8)} 0 0Z`;
}

/**
 * The gold framework inside a wing, like the cells of see-through enamel: two lengthwise veins along the wing and
 * cross veins between them, all in local coordinates from the root (0, 0) to the tip.
 */
function wingCells(tipX: number, tipY: number, width: number): string {
  const length = Math.hypot(tipX, tipY);
  const [normalX, normalY] = [-tipY / length, tipX / length];
  const along = (t: number, offset: number) =>
    `${round(tipX * t + normalX * offset)} ${round(tipY * t + normalY * offset)}`;
  const lengthwise = [0.35, -0.3].map((side) => `M0 0Q${along(0.5, width * side * 1.4)} ${along(0.94, 0)}`).join("");
  const cross = [0.16, 0.28, 0.4, 0.52, 0.64, 0.76]
    .map((t) => {
      const reach = width * 0.62 * Math.sin(Math.PI * t);
      return `M${along(t, -reach)}L${along(t + 0.03, reach)}`;
    })
    .join("");
  return lengthwise + cross;
}

/**
 * A pair of wings, right and mirrored left, in the painting's line style: a pale wing in a brown outline, divided into
 * cells by fine veins, with a small coral spot near each tip.
 */
function wingPair(rootY: number, tipX: number, tipY: number, width: number, kind: "fore" | "hind"): string {
  const stone = [round(tipX * 0.86), round(tipY * 0.86)];
  const angle = round((Math.atan2(tipY, tipX) * 180) / Math.PI);
  return ["right", "left"]
    .map(
      (side) => `
      <g class="df-wing df-wing-${side} df-wing-${kind}" transform="translate(75 ${rootY})${side === "left" ? " scale(-1 1)" : ""}">
        <path class="df-membrane" d="${wing(tipX, tipY, width)}"/>
        <path class="df-vein" d="${wingCells(tipX, tipY, width)}"/>
        <ellipse class="df-spot" cx="${stone[0]}" cy="${stone[1]}" rx="2.6" ry="1.3" transform="rotate(${angle} ${stone[0]} ${stone[1]})"/>
      </g>`,
    )
    .join("");
}

/** The body as a chain of tiny segments, alternating coral and slate and tapering toward the tail. */
function bodySegments(): string {
  return Array.from({ length: 10 }, (_, i) => {
    const y = 42 + i * 5.6;
    const width = round(3 - i * 0.16);
    return `<ellipse class="${i % 2 === 0 ? "df-seg-enamel" : "df-seg-gold"}" cx="75" cy="${round(y)}" rx="${width}" ry="3.1"/>`;
  }).join("");
}

/** The dragonfly seen from above, head up, centered on (75, 55): veined wings, a segmented body, big eyes. */
const DRAGONFLY_DRAWING = `
  ${wingPair(34, 58, -10, 7, "fore")}
  ${wingPair(40, 52, 10, 7, "hind")}
  ${bodySegments()}
  <ellipse class="df-seg-gold" cx="75" cy="98" rx="1.2" ry="2"/>
  <ellipse class="df-thorax" cx="75" cy="33" rx="5.2" ry="7.5"/>
  <circle class="df-eye" cx="71" cy="22" r="3.8"/>
  <circle class="df-eye" cx="79" cy="22" r="3.8"/>`;

/**
 * Lying flat on the lily pad: turned to rest across it, then flattened to the pad's angle, so it rests on the water
 * plane with the pad rather than standing up off it.
 */
const ON_THE_PAD = "translate(66 98) scale(0.8 0.5) rotate(-100) translate(-75 -55)";

/**
 * The dragonfly, a favorite Art Nouveau jewel, resting on a lily pad on still water beside an open water lily. Each
 * part a reaction moves has a class: the wings beat or shimmer, the dragonfly lifts off and circles back, and the
 * water lily opens wider.
 */
export const DRAGONFLY = {
  label: "A dragonfly on a lily pad: tap it",
  reactions: ["flutter", "loop", "shimmer", "bloom", "time"],
  markup: `
    <svg viewBox="0 0 170 140" aria-hidden="true">
      <defs>
        <radialGradient id="df-pad-shade" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" class="df-shade-heart"/>
          <stop offset="1" class="df-shade-rim"/>
        </radialGradient>
        <radialGradient id="df-vein-fade-shape">
          <stop offset="0.65" stop-color="#ffffff"/>
          <stop offset="1" stop-color="#000000"/>
        </radialGradient>
        <mask id="df-vein-fade"><ellipse cx="82" cy="104" rx="64" ry="20" fill="url(#df-vein-fade-shape)"/></mask>
      </defs>
      <ellipse class="df-pool" cx="82" cy="106" rx="78" ry="21"/>
      <g class="df-water">
        <ellipse cx="82" cy="104" rx="80" ry="22"/>
        <ellipse cx="82" cy="104" rx="68" ry="17"/>
      </g>
      <path class="df-pad" d="M82 104Q114 99 148 98C150 112 120 124 82 124C42 124 12 114 14 102C16 90 46 82 82 82C112 82 140 88 146 94Q112 98 82 104Z"/>
      <path class="df-pad-rim" d="M148 98C150 112 120 124 82 124C42 124 12 114 14 102C16 90 46 82 82 82C112 82 140 88 146 94"/>
      <path class="df-pad-rim df-pad-notch" d="M146 94Q112 98 82 104Q114 99 148 98"/>
      <path class="df-pad-veins" mask="url(#df-vein-fade)" d="M76 102C64 99 52 95 34 93M75 105C60 106 44 104 24 106M77 108C68 113 58 115 48 119M82 109C83 114 81 117 85 121M87 108C98 112 108 113 120 118M79 100C74 95 70 91 64 86M85 100C90 95 95 91 101 86M88 104C100 106 116 105 136 108"/>
      <path class="df-pad-edge" d="M20 108C34 118 58 123 82 123C108 123 132 118 144 110"/>
      <g class="df-lily">
        ${withHeart(
          `
        <path class="df-petal df-petal-back" d="M122 96C114 90 110 78 114 68C120 76 124 86 122 96Z"/>
        <path class="df-petal df-petal-back" d="M122 96C130 90 134 78 130 68C124 76 120 86 122 96Z"/>
        <path class="df-petal df-petal-left" d="M122 97C110 96 100 88 98 80C108 82 116 88 122 97Z"/>
        <path class="df-petal df-petal-right" d="M122 97C134 96 144 88 146 80C136 82 128 88 122 97Z"/>
        <path class="df-petal df-petal-middle" d="M122 97C117 88 117 76 122 66C127 76 127 88 122 97Z"/>
        `,
          122,
          97,
        )}
        <g class="df-stamens"><circle cx="118" cy="86" r="1.3"/><circle cx="122" cy="83" r="1.3"/><circle cx="126" cy="86" r="1.3"/></g>
      </g>
      <g class="df-shadow" transform="translate(3 3) ${ON_THE_PAD}">${DRAGONFLY_DRAWING}</g>
      <g class="df-body">
        <g transform="${ON_THE_PAD}">${DRAGONFLY_DRAWING}</g>
      </g>
    </svg>`,
} as const;
