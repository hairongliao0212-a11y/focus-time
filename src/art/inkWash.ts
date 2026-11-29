/**
 * Chinese ink wash: Emperor Huizong's public-domain "Auspicious Cranes" (1112) fills the page, its cranes circling a
 * blue sky over golden clouds, while a veil of rice paper gathers in the middle behind the tasks. Colors come from
 * inkWash.css, so the night version only changes colors.
 */

/**
 * The scenery: the painting, the rice-paper veil behind the tasks, and a hanging-scroll mounting around the page (silk
 * borders, wider above and below, two hanging straps at the top, and brocade corners), under the grain of the paper.
 */
export function inkWashScene(): string {
  return `<div class="ink-scene">
    <svg class="ink-defs" width="0" height="0" aria-hidden="true"><defs>
      <filter id="ink-paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves="2" seed="12"/>
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1"/>
      </filter>
    </defs></svg>
    <figure class="ink-painting">
      <img src="${import.meta.env.BASE_URL}art/huizong-auspicious-cranes.jpg" alt="" />
      <figcaption>Emperor Huizong of Song, Auspicious Cranes, 1112</figcaption>
    </figure>
    <div class="ink-veil"></div>
    <div class="ink-mount">
      <span class="ink-strap ink-strap-left"></span>
      <span class="ink-strap ink-strap-right"></span>
      <span class="ink-corner ink-corner-tl"></span>
      <span class="ink-corner ink-corner-tr"></span>
      <span class="ink-corner ink-corner-bl"></span>
      <span class="ink-corner ink-corner-br"></span>
    </div>
    <svg class="ink-grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#ink-paper)"/></svg>
  </div>`;
}

/** The bird's parts, each a soft-edged area of the 448 × 610 picture, and the joint it turns around. */
const PARTS = [
  { name: "head", area: { x: -60, y: -60, width: 262, height: 285 }, pivot: "170px 220px" },
  { name: "tail", area: { x: 285, y: 250, width: 220, height: 160 }, pivot: "290px 320px" },
];

/** A mask showing one area with feathered edges, or, for the body, everything except the other parts' areas. */
function mask(name: string, shown: { x: number; y: number; width: number; height: number }[], hidden = false): string {
  const background = hidden ? `<rect x="-60" y="-60" width="568" height="730" fill="#ffffff"/>` : "";
  const areas = shown
    .map(
      ({ x, y, width, height }) =>
        `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${hidden ? "#000000" : "#ffffff"}" filter="url(#ink-feather)"/>`,
    )
    .join("");
  return `<mask id="ink-bird-${name}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="568" height="730">${background}${areas}</mask>`;
}

/**
 * The area of the body hidden under a moving part: the part's area pulled in by a margin, so near each joint the body
 * still lies underneath and no paper shows through when the part moves.
 */
function underlap({ x, y, width, height }: (typeof PARTS)[number]["area"]) {
  const margin = 45;
  return { x: x + margin, y: y + margin, width: width - margin * 2, height: height - margin * 2 };
}

/** One part of the bird: the painting shown through its mask, free to move around its joint. */
function part(name: string, pivot: string): string {
  return `<g class="ink-part ink-${name}" style="transform-origin:${pivot}">
    <image href="${import.meta.env.BASE_URL}art/bada-shanren-bird-paper.png" width="448" height="610" mask="url(#ink-bird-${name})"/>
  </g>`;
}

/**
 * The companion: the bird from Bada Shanren's album leaf (he died in 1705), lifted off its paper so every wash of ink
 * stays as he painted it, and split into head, body and tail that move separately like a Live2D figure. The parts are
 * drawn as opaque ink on white, overlapping at the joints (where identical opaque pixels neither darken nor leave a
 * gap), and only then is the paper turned transparent. It is still until tapped; each tap makes it preen, ruffle its
 * feathers, flick its tail, hop, or show today's focus time.
 */
export const BADA_BIRD = {
  label: "Bada Shanren's ink bird: tap it",
  reactions: ["preen", "ruffle", "flick", "hop", "time"],
  markup: `
    <svg viewBox="0 0 448 610" aria-hidden="true">
      <defs>
        <filter id="ink-feather" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
        <!-- Turns white paper transparent and keeps the ink: the darker a pixel, the more opaque. -->
        <filter id="ink-lift" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0.086  0 0 0 0 0.078  0 0 0 0 0.07  -0.333 -0.333 -0.333 1 0"/>
        </filter>
        ${mask(
          "body",
          PARTS.map((p) => underlap(p.area)),
          true,
        )}
        ${PARTS.map((p) => mask(p.name, [p.area])).join("")}
      </defs>
      <g class="ink-bird">
        <g filter="url(#ink-lift)">
          <rect x="-60" y="-60" width="568" height="730" fill="#ffffff"/>
          ${part("body", "200px 450px")}
          ${PARTS.map((p) => part(p.name, p.pivot)).join("")}
        </g>
      </g>
    </svg>`,
} as const;
