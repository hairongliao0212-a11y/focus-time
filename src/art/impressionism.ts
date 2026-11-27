/**
 * Impressionism: Renoir's public-domain "Bal du moulin de la Galette" (1876; he died in 1919) fills the page, its
 * dappled sunlight showing at the sides, while a soft veil of cream light gathers in the middle behind the tasks. A
 * fine canvas grain lies over everything. Colors come from impressionism.css, so the night version only changes
 * colors.
 */

/** The scenery: the painting, the veil of light behind the tasks, and the canvas grain. */
export function impressionismScene(): string {
  return `<div class="imp-scene">
    <svg class="imp-defs" width="0" height="0" aria-hidden="true"><defs>
      <filter id="imp-canvas" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7 0.5" numOctaves="2" seed="18"/>
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1"/>
      </filter>
    </defs></svg>
    <figure class="imp-painting">
      <img src="${import.meta.env.BASE_URL}art/renoir-moulin-de-la-galette.jpg" alt="" />
      <figcaption>Pierre-Auguste Renoir, Bal du moulin de la Galette, 1876</figcaption>
    </figure>
    <div class="imp-veil"></div>
    <svg class="imp-grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#imp-canvas)"/></svg>
  </div>`;
}

/**
 * The girl's outline in a 402 × 1140 box: her red ribbon, curls, lace dress, the watering can and daisies in her
 * hands, and her boots.
 */
const GIRL_OUTLINE =
  "M85 55L115 40L150 20L180 5L205 1L208 12L185 28L172 45L172 60L210 70L240 90L255 115L265 150L270 185L272 220L280 250L282 280L278 300L288 350L300 380L320 425L340 480L345 525L350 570L358 620L360 650L378 648L396 640L374 680L352 700L346 730L356 760L380 762L395 810L385 835L350 855L300 865L250 875L225 890L218 910L220 985L240 1020L268 1052L280 1075L262 1086L230 1086L212 1090L235 1110L240 1132L200 1139L150 1136L120 1125L108 1105L106 1060L110 1025L100 1000L86 970L76 925L70 892L30 922L12 890L8 860L14 800L10 760L6 730L4 670L10 615L20 570L8 520L6 455L16 380L36 350L48 330L35 305L30 270L35 230L40 190L48 150L60 115L85 85Z";

/**
 * The parts she is cut into, bottom to top, each overlapping the one below so no gap shows when they move: the band
 * of the picture each covers, and the joint it turns around.
 */
const PARTS = [
  { name: "legs", top: 850, bottom: 1140, pivot: "200px 1130px" },
  { name: "skirt", top: 600, bottom: 905, pivot: "200px 650px" },
  { name: "body", top: 290, bottom: 660, pivot: "200px 650px" },
  { name: "head", top: 0, bottom: 340, pivot: "180px 300px" },
];

/**
 * A wave that ripples a part when a tap starts it, as wind moves hair or a skirt; at rest its strength is zero, so
 * the painting is untouched. Each reaction that should ripple it gets its own trigger.
 */
function wave(id: string, strength: number, reactions: string[]): string {
  const triggers = reactions
    .map(
      (reaction) =>
        `<animate attributeName="scale" values="0;${strength};${strength * 0.4};0" dur="1.4s" begin="indefinite" data-on="${reaction}"/>`,
    )
    .join("");
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves="2" seed="7"/>
    <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G">${triggers}</feDisplacementMap>
  </filter>`;
}

/**
 * The band of the picture a part shows. Its lower edge fades out softly over the part beneath instead of ending in a
 * line, so when a part moves it blends into its neighbor, like the soft weights between parts of a Live2D model.
 */
function band({ name, top, bottom }: (typeof PARTS)[number]): string {
  // The legs are the bottom part, with nothing beneath to fade into, so they end cleanly at her feet.
  const fill = name === "legs" ? "#ffffff" : `url(#imp-girl-fade-${name})`;
  return `<linearGradient id="imp-girl-fade-${name}" gradientUnits="userSpaceOnUse" x1="0" y1="${bottom - 40}" x2="0" y2="${bottom}">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/>
    </linearGradient>
    <mask id="imp-girl-band-${name}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="482" height="1220">
      <rect x="-40" y="${top}" width="482" height="${bottom - top}" fill="${fill}"/>
    </mask>`;
}

/** One part of the girl: the painting clipped to her outline and to the part's band, free to move on its own. */
function part({ name, pivot }: (typeof PARTS)[number]): string {
  const ripple =
    name === "head" ? ` filter="url(#imp-girl-hair)"` : name === "skirt" ? ` filter="url(#imp-girl-hem)"` : "";
  return `<g class="imp-part imp-${name}" style="transform-origin:${pivot}"${ripple}>
    <g mask="url(#imp-girl-band-${name})">
      <image href="${import.meta.env.BASE_URL}art/renoir-girl-watering-can.jpg" width="402" height="1140"
        clip-path="url(#imp-girl-outline)"/>
    </g>
  </g>`;
}

/**
 * The companion: the little girl from Pierre-Auguste Renoir's public-domain "A Girl with a Watering Can" (1876; he
 * died in 1919), cut along her outline and into parts that move separately, like a Live2D figure: her head turns on
 * her neck, her body leans from the waist, her hair and skirt ripple and settle a moment after she stops. She is
 * still until tapped; each tap makes her hop, look around, curtsy, water her flowers, or tell you today's focus time.
 */
export const RENOIR_GIRL = {
  label: "Renoir's girl with a watering can: tap her",
  reactions: ["hop", "look", "curtsy", "water", "time"],
  markup: `
    <svg viewBox="0 0 402 1140" aria-hidden="true">
      <defs>
        <clipPath id="imp-girl-outline"><path d="${GIRL_OUTLINE}"/></clipPath>
        ${PARTS.map(band).join("")}
        ${wave("imp-girl-hair", 10, ["hop", "look"])}
        ${wave("imp-girl-hem", 8, ["hop", "curtsy"])}
      </defs>
      <!-- In the painting she leans a little to the left; cut out, that reads as tipping over, so she stands upright. -->
      <g transform="rotate(3 200 600)">
      <g class="imp-girl">${PARTS.map(part).join("")}</g>
      <g class="imp-drops">
        <path d="M300 760q6 10 0 16q-6 -6 0 -16Z"/>
        <path d="M318 790q6 10 0 16q-6 -6 0 -16Z"/>
        <path d="M290 820q6 10 0 16q-6 -6 0 -16Z"/>
      </g>
      </g>
    </svg>`,
} as const;
