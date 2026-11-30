/**
 * Ukiyo-e: Katsushika Hokusai's public-domain "The Great Wave off Kanagawa" (about 1831; he died in 1849) fills the
 * whole page, scattered all over with Utagawa Kuniyoshi's cats in a staggered pattern like polka dots. Words that sit
 * on the print are set on slips of washi instead of behind a veil. Colors come from ukiyoe.css, so the night version
 * only changes colors.
 */

/** The scenery: the print and its pattern of cats. */
export function ukiyoeScene(): string {
  return `<div class="uk-scene">
    <figure class="uk-print">
      <img src="${import.meta.env.BASE_URL}art/hokusai-great-wave.jpg" alt="" />
      <figcaption>Katsushika Hokusai, The Great Wave off Kanagawa, about 1831; cats by Utagawa Kuniyoshi</figcaption>
    </figure>
    <div class="uk-cats"></div>
  </div>`;
}

/**
 * The cat's two parts in its 324 × 560 picture, bottom to top: the body reaches up under the head, whose lower edge
 * fades out over it, so no seam shows when the head moves; and the joint each turns around.
 */
const PARTS = [
  { name: "body", top: 190, bottom: 560, pivot: "170px 540px" },
  { name: "head", top: 0, bottom: 240, pivot: "190px 215px" },
];

/** The band of the picture a part shows; the head's lower edge fades out softly over the body. */
function band({ name, top, bottom }: (typeof PARTS)[number]): string {
  const fill = name === "head" ? "url(#uk-cat-fade)" : "#ffffff";
  return `<mask id="uk-cat-${name}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="404" height="640">
    <rect x="-40" y="${top}" width="404" height="${bottom - top}" fill="${fill}"/>
  </mask>`;
}

/** One part of the cat, free to move around its joint. */
function part({ name, pivot }: (typeof PARTS)[number]): string {
  return `<g class="uk-part uk-${name}" style="transform-origin:${pivot}">
    <image href="${import.meta.env.BASE_URL}art/kuniyoshi-cat.png" width="324" height="560" mask="url(#uk-cat-${name})"/>
  </g>`;
}

/**
 * The companion: a seated cat from Utagawa Kuniyoshi's "Cats Suggested as the Fifty-Three Stations of the Tokaido"
 * (about 1850; he died in 1861), cut along its outline and split into head and body. It is still until tapped; each
 * tap makes it tilt its head, wash its face, stretch, hop, or tell you today's focus time.
 */
export const KUNIYOSHI_CAT = {
  label: "Kuniyoshi's cat: tap it",
  reactions: ["tilt", "wash", "stretch", "hop", "time"],
  markup: `
    <svg viewBox="0 0 324 560" aria-hidden="true">
      <defs>
        <linearGradient id="uk-cat-fade" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="240">
          <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/>
        </linearGradient>
        ${PARTS.map(band).join("")}
      </defs>
      <g class="uk-cat">${PARTS.map(part).join("")}</g>
    </svg>`,
} as const;
