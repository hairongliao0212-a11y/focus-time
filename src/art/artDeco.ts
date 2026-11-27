/**
 * Art Deco: the page as a 1920s poster in black, ivory, deep teal and polished gold. A pattern of fans lines the
 * ground inside a double gold frame; a peacock fan opens like a sunburst behind the title; stepped skyscrapers with
 * lit windows and crowned tops rise on either side under crossing searchlights; a fine grain makes it look printed.
 * Original drawings in the spirit of the movement. Colors come from artDeco.css, so the night version only changes
 * colors.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** A small repeatable pseudo-random generator, so the same windows are lit on every visit. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

/** Polished gold: dark and bright bands, as light catches a metal surface. */
function goldGradient(id: string): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#7a5c1c"/><stop offset="0.3" stop-color="#e9cf86"/>
    <stop offset="0.5" stop-color="#a8842e"/><stop offset="0.72" stop-color="#f6e3a6"/>
    <stop offset="1" stop-color="#7a5c1c"/>
  </linearGradient>`;
}

/** Shared definitions: polished gold, searchlight beams, a lining of fans, and a fine print grain. */
const DEFS = `
  <svg class="deco-defs" width="0" height="0" aria-hidden="true"><defs>
    ${goldGradient("deco-gold")}
    <linearGradient id="deco-beam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" class="deco-beam-near"/><stop offset="1" class="deco-beam-far"/>
    </linearGradient>
    <pattern id="deco-fans" width="48" height="24" patternUnits="userSpaceOnUse">
      <path class="deco-fan-line" d="M0 24A24 24 0 0 1 48 24M8 24A16 16 0 0 1 40 24M16 24A8 8 0 0 1 32 24
        M-24 12A24 24 0 0 1 24 12M24 12A24 24 0 0 1 72 12"/>
    </pattern>
    <filter id="deco-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="21"/>
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1"/>
    </filter>
  </defs></svg>`;

/** The peacock fan: rays and two layers of feathers opening from a point just below the title, with gold eyes. */
function peacockFan(): string {
  const feathers = 13;
  const [cx, cy] = [200, 200];
  const rays = Array.from({ length: feathers }, (_, i) => {
    const angle = Math.PI + (i / (feathers - 1)) * Math.PI;
    return `M${cx} ${cy}L${round(cx + 196 * Math.cos(angle))} ${round(cy + 196 * Math.sin(angle))}`;
  }).join("");
  const eyes = Array.from({ length: feathers - 2 }, (_, i) => {
    const angle = Math.PI + ((i + 1) / (feathers - 1)) * Math.PI;
    const [x, y] = [round(cx + 150 * Math.cos(angle)), round(cy + 150 * Math.sin(angle))];
    return `<circle class="deco-eye" cx="${x}" cy="${y}" r="9"/><circle class="deco-eye-center" cx="${x}" cy="${y}" r="3.5"/>`;
  }).join("");
  return `
  <svg class="deco-fan" viewBox="0 0 400 200" aria-hidden="true">
    <path class="deco-fan-outer" d="M4 200A196 196 0 0 1 396 200Z"/>
    <path class="deco-fan-inner" d="M48 200A152 152 0 0 1 352 200Z"/>
    <path class="deco-fan-heart" d="M110 200A90 90 0 0 1 290 200Z"/>
    <path class="deco-gold-line" d="${rays}"/>
    <path class="deco-gold-line" d="M4 200A196 196 0 0 1 396 200M48 200A152 152 0 0 1 352 200M110 200A90 90 0 0 1 290 200"/>
    ${eyes}
  </svg>`;
}

type Crown = "spire" | "sunburst" | "stepped";

/**
 * A stepped skyscraper standing on the ground of an 400 × 800 box: three setbacks, gold piers, a grid of windows
 * (some lit) and a crown on top.
 */
function tower(cx: number, width: number, height: number, crown: Crown, back: boolean, random: () => number): string {
  const ground = 800;
  const tiers: [number, number][] = [
    [width, height * 0.6],
    [width * 0.78, height * 0.82],
    [width * 0.56, height],
  ];
  const left = tiers.flatMap(([w, h], i) => {
    const x = round(cx - w / 2);
    const below = i === 0 ? ground : round(ground - tiers[i - 1][1]);
    return [`${x} ${below}`, `${x} ${round(ground - h)}`];
  });
  const right = tiers
    .map(([w, h], i) => {
      const x = round(cx + w / 2);
      const below = i === 0 ? ground : round(ground - tiers[i - 1][1]);
      return [`${x} ${round(ground - h)}`, `${x} ${below}`];
    })
    .reverse()
    .flat();
  const body = `<path class="${back ? "deco-tower-back" : "deco-tower"}" d="M${left.join("L")}L${right.join("L")}Z"/>`;

  const piers = tiers
    .map(([w, h], i) => {
      const bottom = i === 0 ? ground : ground - tiers[i - 1][1];
      const top = ground - h;
      return [-0.32, 0, 0.32].map((f) => `M${round(cx + f * w)} ${round(bottom)}V${round(top + 6)}`).join("");
    })
    .join("");

  const windows: string[] = [];
  tiers.forEach(([w, h], i) => {
    const bottom = i === 0 ? ground : ground - tiers[i - 1][1];
    for (let y = ground - h + 14; y < bottom - 12; y += 16) {
      for (let x = cx - w / 2 + 8; x < cx + w / 2 - 10; x += 12) {
        const lit = random() < 0.32;
        windows.push(
          `<rect class="${lit ? "deco-window-lit" : "deco-window"}" x="${round(x)}" y="${round(y)}" width="5" height="8"/>`,
        );
      }
    }
  });

  const top = ground - height;
  const half = (width * 0.56) / 2;
  const crowns: Record<Crown, string> = {
    spire: `<path class="deco-crown" d="M${round(cx - half * 0.5)} ${round(top)}L${cx} ${round(top - 90)}L${round(cx + half * 0.5)} ${round(top)}Z"/>
      <path class="deco-gold-line" d="M${cx} ${round(top - 90)}V${round(top - 130)}"/>`,
    sunburst: [1, 0.72, 0.46]
      .map(
        (f) =>
          `<path class="deco-crown-arch" d="M${round(cx - half * f)} ${round(top)}A${round(half * f)} ${round(half * f)} 0 0 1 ${round(cx + half * f)} ${round(top)}Z"/>`,
      )
      .join("")
      .concat(
        Array.from({ length: 7 }, (_, i) => {
          const angle = Math.PI + ((i + 1) / 8) * Math.PI;
          return `<path class="deco-gold-line" d="M${cx} ${round(top)}L${round(cx + half * Math.cos(angle))} ${round(top + half * Math.sin(angle))}"/>`;
        }).join(""),
        `<path class="deco-gold-line" d="M${cx} ${round(top - half)}V${round(top - half - 50)}"/>`,
      ),
    stepped: `<path class="deco-crown" d="M${round(cx - half * 0.7)} ${round(top)}V${round(top - 18)}H${round(cx - half * 0.4)}V${round(top - 36)}H${round(cx + half * 0.4)}V${round(top - 18)}H${round(cx + half * 0.7)}V${round(top)}Z"/>`,
  };

  return `<g${back ? ' class="deco-back"' : ""}>${body}<g class="deco-windows">${windows.join("")}</g><path class="deco-pier" d="${piers}"/>${crowns[crown]}</g>`;
}

/** A hazy row of distant towers, plain stepped silhouettes with only a few lights, for depth behind the city. */
function distantTowers(random: () => number): string {
  const towers = [
    [0, 70, 300],
    [60, 60, 420],
    [110, 80, 340],
    [180, 55, 470],
    [230, 75, 360],
    [300, 60, 440],
    [350, 60, 320],
  ]
    .map(([x, width, height]) => {
      const top = 800 - height;
      const step = width * 0.2;
      const outline = `M${x} 800V${top + 40}H${x + step}V${top}H${x + width - step}V${top + 40}H${x + width}V800Z`;
      const lights = Array.from({ length: 4 }, () => {
        const [lx, ly] = [x + 8 + random() * (width - 16), top + 50 + random() * (height - 80)];
        return `<rect class="deco-window-lit" x="${round(lx)}" y="${round(ly)}" width="4" height="6"/>`;
      }).join("");
      return `<path d="${outline}"/>${lights}`;
    })
    .join("");
  return `<g class="deco-distant">${towers}</g>`;
}

/**
 * A skyline in three depths: a hazy distant row, two towers behind, and two in front, with searchlight beams crossing
 * the dusk sky behind them. `seed` varies the lit windows. */
function skyline(className: string, seed: number, mirrored: boolean): string {
  const random = seeded(seed);
  const flip = mirrored ? ` transform="translate(400 0) scale(-1 1)"` : "";
  return `
  <svg class="deco-skyline ${className}" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g${flip}>
      <path class="deco-searchlight" d="M150 800L20 0H70Z"/>
      <path class="deco-searchlight" d="M260 800L330 0H390Z"/>
      ${distantTowers(random)}
      ${tower(70, 100, 430, "stepped", true, random)}
      ${tower(250, 90, 380, "spire", true, random)}
      ${tower(150, 130, 640, "sunburst", false, random)}
      ${tower(320, 120, 510, "spire", false, random)}
      <rect class="deco-ground" x="0" y="788" width="400" height="12"/>
    </g>
  </svg>`;
}

/**
 * The scenery: a lining of fans in a double gold frame, a peacock fan behind the title, and a skyline each side that
 * darkens toward the edges of the page, as if lit from the middle.
 */
export function artDecoScene(): string {
  return `<div class="deco-scene">
    ${DEFS}
    <svg class="deco-lining" aria-hidden="true"><rect width="100%" height="100%" fill="url(#deco-fans)"/></svg>
    ${skyline("deco-skyline-left", 1925, false)}
    ${skyline("deco-skyline-right", 1930, true)}
    <div class="deco-dusk deco-dusk-left"></div>
    <div class="deco-dusk deco-dusk-right"></div>
    ${peacockFan()}
    <div class="deco-frame"></div>
    <svg class="deco-grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#deco-grain)"/></svg>
  </div>`;
}

/**
 * The companion: an Art Deco table lamp with a pleated gold shade on a stepped teal base. Each tap makes it glow,
 * flicker, send out beams of light, sparkle, or show today's focus time.
 */
export const DECO_LAMP = {
  label: "An Art Deco table lamp: tap it",
  reactions: ["glow", "flicker", "beam", "sparkle", "time"],
  markup: `
    <svg viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        ${goldGradient("deco-lamp-gold")}
        <radialGradient id="deco-lamp-light">
          <stop offset="0" stop-color="#fff3c4" stop-opacity="0.95"/>
          <stop offset="1" stop-color="#f3d98a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle class="deco-lamp-glow" cx="80" cy="70" r="72"/>
      <path class="deco-lamp-beams" d="M80 70L8 4M80 70L40 0M80 70L80 0M80 70L120 0M80 70L152 4M80 70L2 50M80 70L158 50"/>
      <g class="deco-lamp-stars">
        <path d="M24 30L26 36L32 38L26 40L24 46L22 40L16 38L22 36Z"/>
        <path d="M134 22L136 27L141 29L136 31L134 36L132 31L127 29L132 27Z"/>
        <path d="M140 88L141.5 92L145.5 93.5L141.5 95L140 99L138.5 95L134.5 93.5L138.5 92Z"/>
      </g>
      <g class="deco-lamp">
        <path class="deco-lamp-shade" d="M38 100L58 40H102L122 100Z"/>
        <path class="deco-lamp-pleats" d="M48 100L64 40M64 100L72 40M80 100V40M96 100L88 40M112 100L96 40"/>
        <path class="deco-lamp-rim" d="M38 100H122M58 40H102"/>
        <rect class="deco-lamp-metal" x="76" y="100" width="8" height="54"/>
        <path class="deco-lamp-metal-line" d="M66 118H94M70 130H90"/>
        <path class="deco-lamp-base" d="M46 178L60 154H100L114 178Z"/>
        <path class="deco-lamp-metal-line" d="M60 154L80 178L100 154"/>
        <rect class="deco-lamp-metal" x="36" y="178" width="88" height="9"/>
      </g>
    </svg>`,
} as const;
