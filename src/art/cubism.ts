/**
 * Cubism: the page as a still life broken into flat planes, in the earthy colors of Braque, Picasso and Juan Gris
 * (ochre, umber, slate, cream and blue). A faceted ground, painted over with brush texture, fills the page, with a
 * collage of three of Gris's still lifes around the tasks. Colors come from cubism.css, so the night version only
 * changes colors.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** A small repeatable pseudo-random generator, so the facets fall the same way on every visit. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

/**
 * The faceted ground: a jittered grid split into triangles, each a flat plane in one of seven muted tones, with
 * "passage" shading (a soft dark edge that fades across the plane), as in Analytic Cubism.
 */
function facets(): string {
  const random = seeded(1912);
  const [columns, rows] = [10, 7];
  const points = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => {
      const inside = row > 0 && row < rows && column > 0 && column < columns;
      const jitter = (size: number) => (inside ? (random() - 0.5) * size : 0);
      return [round(column * 16 + jitter(10)), round(row * (100 / rows) + jitter(8))];
    }),
  );
  const planes: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const [a, b, c, d] = [
        points[row][column],
        points[row][column + 1],
        points[row + 1][column + 1],
        points[row + 1][column],
      ];
      const halves =
        (row + column) % 2 === 0
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const triangle of halves) {
        const outline = `M${triangle.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
        const tone = Math.floor(random() * 7);
        const shade = Math.floor(random() * 4);
        planes.push(
          `<path class="cub-f${tone}" d="${outline}"/><path fill="url(#cub-shade-${shade})" d="${outline}"/>`,
        );
        if (random() < 0.35) planes.push(`<path fill="url(#cub-hatch-${Math.floor(random() * 3)})" d="${outline}"/>`);
      }
    }
  }
  return planes.join("");
}

/** Four directions of passage shading: dark along one edge of a plane, fading to nothing. */
const SHADES = ["0 0 1 0", "1 0 0 1", "0 1 1 0", "1 1 0 0"]
  .map((coords, i) => {
    const [x1, y1, x2, y2] = coords.split(" ");
    return `<linearGradient id="cub-shade-${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
      <stop offset="0" class="cub-shade-dark"/><stop offset="0.7" class="cub-shade-clear"/>
    </linearGradient>`;
  })
  .join("");

/** Short slanted brush marks in three directions, like Cézanne's patches of parallel strokes. */
const HATCHES = [-35, 20, 65]
  .map(
    (angle, i) => `<pattern id="cub-hatch-${i}" width="3" height="3" patternUnits="userSpaceOnUse"
      patternTransform="rotate(${angle})"><path class="cub-hatch-stroke" d="M0.4 2.4H1.9M1.5 0.9H2.8"/></pattern>`,
  )
  .join("");

/**
 * Filters that make the drawing look painted by hand: a gentle wobble that bends the facets' straight edges, and the
 * streaks and grain of oil paint on canvas laid over the whole page, paintings included, so everything shares one
 * surface.
 */
const PAINT_FILTERS = `
  <svg class="cub-defs" width="0" height="0" aria-hidden="true"><defs>
    <filter id="cub-hand-fine" x="-2%" y="-2%" width="104%" height="104%">
      <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="5"/>
      <feDisplacementMap in="SourceGraphic" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="cub-canvas" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.08" numOctaves="3" seed="11" result="strokes"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="4" result="grain"/>
      <feComposite in="strokes" in2="grain" operator="arithmetic" k2="0.7" k3="0.3"/>
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="2.6" intercept="-0.8"/>
        <feFuncG type="linear" slope="2.6" intercept="-0.8"/>
        <feFuncB type="linear" slope="2.6" intercept="-0.8"/>
      </feComponentTransfer>
    </filter>
  </defs></svg>`;

/** One of Juan Gris's paintings (public domain; he died in 1927), cut out with slanted edges like pasted paper. */
function painting(className: string, file: string, caption: string): string {
  return `<figure class="cub-painting ${className}">
    <img src="${import.meta.env.BASE_URL}art/${file}" alt="" />
    ${caption === "" ? "" : `<figcaption>${caption}</figcaption>`}
  </figure>`;
}

/**
 * The scenery: a faceted ground painted over with brush texture, and a collage of three Juan Gris still lifes cut
 * with slanted edges: "Guitar and Glass" on the left, "Guitar, Book and Newspaper" on the right, and a scrap of
 * "Guitar and Pipe" tucked in beside the title.
 */
export function cubismScene(): string {
  return `<div class="cub-scene">
    ${PAINT_FILTERS}
    <svg class="cub-facets" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>${SHADES}${HATCHES}
        <pattern id="cub-dot" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" class="cub-dot-fill"/>
        </pattern>
      </defs>
      <g filter="url(#cub-hand-fine)">${facets()}</g>
    </svg>
    ${painting("cub-painting-left", "gris-guitar-and-glass.jpg", "Juan Gris, Guitar and Glass, 1913")}
    ${painting("cub-painting-right", "gris-guitar-book-newspaper.jpg", "Juan Gris, Guitar, Book and Newspaper, 1920")}
    ${painting("cub-painting-scrap", "gris-guitar-and-pipe.jpg", "")}
    <svg class="cub-canvas" aria-hidden="true"><rect width="100%" height="100%" filter="url(#cub-canvas)"/></svg>
  </div>`;
}

/** One plane of the guitar, with how far it flies when the guitar scatters. */
function piece(className: string, d: string, dx: number, dy: number, turn: number): string {
  return `<path class="cub-piece ${className}" d="${d}" style="--dx:${dx}px;--dy:${dy}px;--turn:${turn}deg"/>`;
}

/**
 * The companion: a guitar broken into planes, as Picasso and Braque painted it. Each tap scatters its pieces and
 * snaps them back, strums its strings, turns it to show another side, shifts its planes, or shows today's focus time.
 */
export const CUBIST_GUITAR = {
  label: "A cubist guitar: tap it",
  reactions: ["scatter", "strum", "turn", "shift", "time"],
  markup: `
    <svg viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        <filter id="cub-hand-guitar" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="8"/>
          <feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <g filter="url(#cub-hand-guitar)">
      <g class="cub-guitar">
        ${piece("cub-plane-slate", "M42 70L80 56L114 68L120 100L80 92L34 104Z", -10, -16, -10)}
        ${piece("cub-plane-ochre", "M30 110L80 95V186L40 176L20 146Z", -18, 8, -8)}
        ${piece("cub-plane-umber", "M80 88L128 100L140 140L120 178L80 182Z", 18, 6, 9)}
        <path class="cub-piece cub-dots" d="M98 132L132 136L120 170Z" style="--dx:22px;--dy:14px;--turn:14deg"/>
        <circle class="cub-piece cub-hole" cx="80" cy="120" r="16" style="--dx:0px;--dy:-6px;--turn:0deg"/>
        ${piece("cub-plane-cream", "M80 104A16 16 0 0 1 96 120H80Z", 10, -10, 20)}
        ${piece("cub-neck", "M72 6H90L88 66H74Z", 4, -18, 6)}
        ${piece("cub-neck", "M68 0H94L92 12H70Z", -6, -22, -12)}
        <rect class="cub-piece cub-bridge" x="64" y="152" width="32" height="6" style="--dx:0px;--dy:12px;--turn:-6deg"/>
        <path class="cub-strings" d="M75 10V154M79 10V154M83 10V154M87 10V154"/>
        <path class="cub-frets" d="M73 20H89M73 32H89M74 44H88M74 56H88"/>
      </g>
      </g>
      <g class="cub-notes">
        <path d="M130 50V30L146 26V46"/>
        <ellipse cx="127" cy="50" rx="4" ry="3"/>
        <ellipse cx="143" cy="46" rx="4" ry="3"/>
        <path d="M24 44V26"/>
        <ellipse cx="21" cy="44" rx="4" ry="3"/>
      </g>
    </svg>`,
} as const;
