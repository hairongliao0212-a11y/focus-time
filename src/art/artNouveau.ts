/**
 * Art Nouveau: warm printed paper framed like a poster. A great gold halo rings the title, whiplash vines with
 * irises climb both edges, and a frieze of tall lilies runs along the bottom. Original drawings in the spirit of the
 * movement: soft painted fills with fine gold contour lines, the style's signature. Colors come from artNouveau.css,
 * so the night version only changes colors.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** Points around a circle, for the halo's ring of dots. */
function around(count: number, radius: number, center = 200): [number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return [round(center + radius * Math.cos(angle)), round(center + radius * Math.sin(angle))];
  });
}

/** The great halo behind the title: gold rings, a band of mosaic dots, and short rays around a softly lit center. */
function halo(): string {
  const dots = around(72, 168)
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`)
    .join("");
  const rayLines = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return `M${round(200 + 118 * cos)} ${round(200 + 118 * sin)}L${round(200 + 146 * cos)} ${round(200 + 146 * sin)}`;
  }).join("");
  return `
  <svg class="an-halo" viewBox="0 0 400 400">
    <circle class="an-halo-glow" cx="200" cy="200" r="196"/>
    <circle class="an-halo-line" cx="200" cy="200" r="196"/>
    <circle class="an-halo-line an-halo-fine" cx="200" cy="200" r="182"/>
    <g class="an-halo-dots">${dots}</g>
    <circle class="an-halo-line an-halo-fine" cx="200" cy="200" r="154"/>
    <path class="an-halo-rays" d="${rayLines}"/>
    <circle class="an-halo-line an-halo-fine" cx="200" cy="200" r="112"/>
  </svg>`;
}

/** A pointed leaf, `length` long, starting at the origin and pointing right. */
function leaf(length: number, width: number): string {
  return `M0 0C${round(length * 0.3)} ${-width} ${round(length * 0.7)} ${round(-width * 0.8)} ${length} 0C${round(length * 0.7)} ${round(width * 0.5)} ${round(length * 0.3)} ${round(width * 0.7)} 0 0Z`;
}

/** An iris seen from the side: three falling petals and three upright ones, centered on the origin. */
const IRIS = `
  <path class="an-petal an-petal-dark" d="M0 0C-14 2-22 14-18 26C-10 20-4 10 0 0Z"/>
  <path class="an-petal an-petal-dark" d="M0 0C14 2 22 14 18 26C10 20 4 10 0 0Z"/>
  <path class="an-petal" d="M0 0C-8-10-6-26 0-34C6-26 8-10 0 0Z"/>
  <path class="an-petal an-petal-lit" d="M0 0C-10-6-20-14-20-24C-12-20-4-12 0 0Z"/>
  <path class="an-petal an-petal-lit" d="M0 0C10-6 20-14 20-24C12-20 4-12 0 0Z"/>
  <circle class="an-heart" cx="0" cy="2" r="2.6"/>`;

/** Where slim leaves grow along the vine, how big they are, and which way they point. */
const VINE_LEAVES = [
  [52, 690, 40, 8, -150],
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
];

/** Tiny bell flowers hanging from fine stalks along the vine: where each stalk starts and where its bell hangs. */
const BELLS = [
  [60, 560, 78, 584],
  [80, 340, 100, 360],
  [96, 140, 76, 166],
  [52, 700, 32, 722],
  [104, 250, 124, 270],
];

/**
 * A whiplash vine climbing the edge of the page, curling into tendrils and opening into irises. It's drawn for the
 * left edge; the right edge uses the same drawing, mirrored.
 */
function vine(side: "left" | "right"): string {
  const leaves = VINE_LEAVES.map(
    ([x, y, length, width, angle]) =>
      `<path class="an-leaf" transform="translate(${x} ${y}) rotate(${angle})" d="${leaf(length, width)}"/>`,
  ).join("");
  const bells = BELLS.map(
    ([x, y, bellX, bellY]) => `
      <path class="an-tendril" d="M${x} ${y}C${x + (bellX - x) * 0.4} ${y - 6} ${bellX} ${bellY - 14} ${bellX} ${bellY - 4}"/>
      <path class="an-bell" d="M${bellX - 4} ${bellY - 4}C${bellX - 4} ${bellY + 4} ${bellX - 2} ${bellY + 6} ${bellX - 5} ${bellY + 8}C${bellX - 1} ${bellY + 7} ${bellX + 1} ${bellY + 7} ${bellX + 5} ${bellY + 8}C${bellX + 2} ${bellY + 6} ${bellX + 4} ${bellY + 4} ${bellX + 4} ${bellY - 4}Z"/>`,
  ).join("");
  // The view starts above the top iris, so its petals have room even when the window is tall and wide.
  return `
  <svg class="an-vine an-vine-${side}" viewBox="0 -60 200 860" preserveAspectRatio="xMidYMax meet">
    <path class="an-stem" d="M40 800C10 700 90 640 60 560C30 480 110 430 80 340C55 260 120 220 96 140C86 100 110 70 130 50"/>
    <path class="an-tendril" d="M60 560C110 560 150 520 140 480C134 456 112 458 116 476M80 340C30 330 10 290 22 262C30 244 50 250 44 266M96 140C140 150 168 120 160 92C156 76 138 80 142 94M66 610C30 600 18 570 30 552C38 542 50 548 46 558M86 420C130 410 150 380 140 360C134 350 124 354 128 362"/>
    ${leaves}
    ${bells}
    <g transform="translate(130 50) rotate(18) scale(0.8)">${IRIS}</g>
    <g transform="translate(150 470) rotate(-8) scale(0.62)">${IRIS}</g>
    <g transform="translate(24 262) rotate(-24) scale(0.55)">${IRIS}</g>
    <ellipse class="an-bud" cx="160" cy="92" rx="3.5" ry="7" transform="rotate(30 160 92)"/>
    <ellipse class="an-bud" cx="142" cy="480" rx="3" ry="6" transform="rotate(-20 142 480)"/>
  </svg>`;
}

/** A frieze of tall stylized lilies along the bottom of the page, like the border of a poster. */
function frieze(): string {
  const lilies = Array.from({ length: 11 }, (_, i) => {
    const x = 45 + i * 91;
    const height = 70 + ((i * 37) % 30);
    const top = 120 - height;
    return `
      <path class="an-frieze-stem" d="M${x} 120C${x - 4} ${top + 40} ${x + 4} ${top + 20} ${x} ${top + 8}"/>
      <path class="an-leaf" transform="translate(${x} 112) rotate(-130)" d="${leaf(30, 6)}"/>
      <path class="an-leaf" transform="translate(${x} 104) rotate(-55)" d="${leaf(26, 5)}"/>
      <path class="an-petal an-petal-lit" d="M${x} ${top + 8}C${x - 10} ${top + 4} ${x - 12} ${top - 8} ${x - 8} ${top - 14}C${x - 4} ${top - 6} ${x - 2} ${top} ${x} ${top + 8}Z"/>
      <path class="an-petal an-petal-lit" d="M${x} ${top + 8}C${x + 10} ${top + 4} ${x + 12} ${top - 8} ${x + 8} ${top - 14}C${x + 4} ${top - 6} ${x + 2} ${top} ${x} ${top + 8}Z"/>
      <path class="an-petal" d="M${x} ${top + 8}C${x - 4} ${top - 2} ${x - 3} ${top - 12} ${x} ${top - 18}C${x + 3} ${top - 12} ${x + 4} ${top - 2} ${x} ${top + 8}Z"/>`;
  }).join("");
  return `
  <svg class="an-frieze" viewBox="0 0 1000 120">
    ${lilies}
    <path class="an-frieze-band" d="M0 120V112C120 98 240 98 360 108C480 118 520 118 640 108C760 98 880 98 1000 112V120Z"/>
  </svg>`;
}

/** The scenery, back to front: paper, halo, vines on both edges, then the frieze. */
export function artNouveauScene(): string {
  return `<div class="an-scene">
    <svg class="an-defs" width="0" height="0" aria-hidden="true"><defs>
      <linearGradient id="an-leaf-light" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style="stop-color:var(--an-leaf-lit)"/><stop offset="0.55" style="stop-color:var(--an-leaf)"/><stop offset="1" style="stop-color:var(--an-leaf-dark)"/>
      </linearGradient>
      <linearGradient id="an-petal-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--an-petal-lit)"/><stop offset="1" style="stop-color:var(--an-petal)"/>
      </linearGradient>
      <radialGradient id="an-halo-light">
        <stop offset="0" style="stop-color:var(--an-halo-fill);stop-opacity:0.9"/><stop offset="1" style="stop-color:var(--an-halo-fill);stop-opacity:0"/>
      </radialGradient>
    </defs></svg>
    ${halo()}
    ${vine("left")}
    ${vine("right")}
    ${frieze()}
  </div>`;
}

/** One wing, drawn for the right side from its root at the origin; the left side mirrors it. */
function wing(tipX: number, tipY: number, width: number): string {
  const midX = round(tipX * 0.55);
  const midY = round(tipY * 0.55);
  return `M0 0C${midX} ${round(midY - width)} ${round(tipX - 6)} ${round(tipY - width * 0.6)} ${tipX} ${tipY}C${round(tipX - 4)} ${round(tipY + width * 0.7)} ${midX} ${round(midY + width * 0.8)} 0 0Z`;
}

/** A pair of wings, right and mirrored left, each with a gold vein and the dark spot near its tip. */
function wingPair(rootY: number, tipX: number, tipY: number, width: number, kind: "fore" | "hind"): string {
  const spot = [round(tipX * 0.86), round(tipY * 0.86)];
  return ["right", "left"]
    .map(
      (side) => `
      <g class="df-wing df-wing-${side} df-wing-${kind}" transform="translate(75 ${rootY})${side === "left" ? " scale(-1 1)" : ""}">
        <path class="df-membrane" d="${wing(tipX, tipY, width)}"/>
        <path class="df-vein" d="M0 0L${round(tipX * 0.96)} ${round(tipY * 0.96)}M${round(tipX * 0.3)} ${round(tipY * 0.3)}l4 ${round(width * 0.5)}M${round(tipX * 0.55)} ${round(tipY * 0.55)}l4 ${round(width * 0.45)}"/>
        <ellipse class="df-spot" cx="${spot[0]}" cy="${spot[1]}" rx="3" ry="1.4" transform="rotate(${round((Math.atan2(tipY, tipX) * 180) / Math.PI)} ${spot[0]} ${spot[1]})"/>
      </g>`,
    )
    .join("");
}

/** The dragonfly seen from above, head up, centered on (75, 55): four wings, a slender jeweled body and big eyes. */
const DRAGONFLY_DRAWING = `
  ${wingPair(34, 58, -10, 7, "fore")}
  ${wingPair(40, 52, 10, 7, "hind")}
  <path class="df-abdomen" d="M72 40C71 60 72 80 74 96C74.6 99 75.4 99 76 96C78 80 79 60 78 40Z"/>
  <path class="df-rings" d="M72 50H78M72.2 60H77.8M72.6 70H77.4M73 80H77M73.6 89H76.4"/>
  <ellipse class="df-thorax" cx="75" cy="33" rx="5.5" ry="8"/>
  <circle class="df-eye" cx="71" cy="22" r="4"/>
  <circle class="df-eye" cx="79" cy="22" r="4"/>`;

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
        <linearGradient id="an-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#e2f1ea"/><stop offset="0.5" stop-color="#c9d2f2"/><stop offset="1" stop-color="#f0e2b4"/>
        </linearGradient>
        <linearGradient id="an-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2f6a62"/><stop offset="0.6" stop-color="#3f7f72"/><stop offset="1" stop-color="#b08d4a"/>
        </linearGradient>
        <linearGradient id="an-lily" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#e6c3cc"/>
        </linearGradient>
        <radialGradient id="an-pad" cx="45%" cy="40%" r="70%">
          <stop offset="0" stop-color="#a9bb8a"/><stop offset="0.7" stop-color="#7d9668"/><stop offset="1" stop-color="#5a7048"/>
        </radialGradient>
      </defs>
      <g class="df-water">
        <ellipse cx="82" cy="104" rx="80" ry="22"/>
        <ellipse cx="82" cy="104" rx="68" ry="17"/>
      </g>
      <path class="df-pad" d="M82 104L148 98C150 112 120 124 82 124C42 124 12 114 14 102C16 90 46 82 82 82C112 82 140 88 146 94Z"/>
      <path class="df-pad-veins" d="M82 104L30 92M82 104L18 106M82 104L44 121M82 104L84 124M82 104L124 120M82 104L62 83M82 104L104 83"/>
      <g class="df-lily">
        <path class="df-petal df-petal-back" d="M122 96C114 90 110 78 114 68C120 76 124 86 122 96Z"/>
        <path class="df-petal df-petal-back" d="M122 96C130 90 134 78 130 68C124 76 120 86 122 96Z"/>
        <path class="df-petal df-petal-left" d="M122 97C110 96 100 88 98 80C108 82 116 88 122 97Z"/>
        <path class="df-petal df-petal-right" d="M122 97C134 96 144 88 146 80C136 82 128 88 122 97Z"/>
        <path class="df-petal df-petal-middle" d="M122 97C117 88 117 76 122 66C127 76 127 88 122 97Z"/>
        <g class="df-stamens"><circle cx="118" cy="86" r="1.3"/><circle cx="122" cy="83" r="1.3"/><circle cx="126" cy="86" r="1.3"/></g>
      </g>
      <g class="df-shadow" transform="translate(3 3) ${ON_THE_PAD}">${DRAGONFLY_DRAWING}</g>
      <g class="df-body">
        <g transform="${ON_THE_PAD}">${DRAGONFLY_DRAWING}</g>
      </g>
    </svg>`,
} as const;
