import type { DecorationId } from "./appearance";

/** A repeatable pseudo-random sequence, so flakes and leaves land in the same places every visit. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

/** A gradient stop colored by the theme's decoration color, optionally mixed with white or black. */
function stop(offset: number, mix: string, opacity: number): string {
  return `<stop offset="${offset}" style="stop-color:${mix};stop-opacity:${opacity}" />`;
}

const DECO = "var(--deco)";
const lighter = (percentWhite: number) => `color-mix(in srgb, var(--deco), white ${percentWhite}%)`;
const darker = (percentBlack: number) => `color-mix(in srgb, var(--deco), black ${percentBlack}%)`;

/** Gradients live in one hidden SVG so every piece of a decoration can share them by id. */
function defs(content: string): string {
  return `<svg class="deco-defs" width="0" height="0" aria-hidden="true"><defs>${content}</defs></svg>`;
}

/** A tapered leaf of the given length, starting at the origin and pointing right. */
function leafPath(length: number, width: number): string {
  const l = round(length);
  const w = round(width);
  return `M0 0C${round(l * 0.3)} ${-w} ${round(l * 0.7)} ${round(-w * 0.6)} ${l} 0C${round(l * 0.7)} ${round(w * 0.35)} ${round(l * 0.3)} ${round(w * 0.75)} 0 0Z`;
}

function ripples(): string {
  const gradients = defs(
    `<radialGradient id="ripple-glow">${stop(0, lighter(40), 0.35)}${stop(1, DECO, 0)}</radialGradient>`,
  );
  const spot = (className: string) => {
    const rings = [0, 1, 2, 3]
      .map(
        (i) =>
          `<g class="ring" style="animation-delay:${-i * 2}s">` +
          `<ellipse class="ring-light" rx="100" ry="58" /><ellipse class="ring-dark" rx="95" ry="55" /></g>`,
      )
      .join("");
    return (
      `<svg class="deco-piece ripple ${className}" viewBox="-150 -90 300 180">` +
      `<ellipse rx="70" ry="40" fill="url(#ripple-glow)" />${rings}</svg>`
    );
  };
  return gradients + spot("ripple-top-left") + spot("ripple-bottom-right") + spot("ripple-side");
}

/** Puffs (x, y, radius) that overlap into one soft cloud. */
const CLOUD_PUFFS = [
  [70, 96, 36],
  [108, 74, 46],
  [158, 60, 54],
  [208, 76, 44],
  [246, 96, 32],
  [150, 98, 48],
  [96, 104, 32],
  [204, 104, 34],
];

/** Cloud widths in pixels; each cloud wanders along its own random path. */
const CLOUD_WIDTHS = [340, 260, 420, 300, 220];

/** A random wandering path: four waypoints up to about half the screen across and a sixth down. */
function wanderKeyframes(name: string, random: () => number): string {
  const steps = [0, 25, 50, 75, 100].map((percent) => {
    const x = percent === 0 ? 0 : round((random() - 0.5) * 90);
    const y = percent === 0 ? 0 : round((random() - 0.5) * 32);
    return `${percent}%{transform:translate(${x}vw,${y}vh)}`;
  });
  return `@keyframes ${name}{${steps.join("")}}`;
}

function clouds(random: () => number = Math.random): string {
  const gradients = defs(
    `<linearGradient id="cloud-body" x1="0" y1="0" x2="0" y2="1">` +
      `${stop(0, lighter(85), 0.95)}${stop(0.55, lighter(55), 0.85)}${stop(1, DECO, 0.7)}</linearGradient>` +
      `<radialGradient id="cloud-shine" cx="0.45" cy="0.3" r="0.5">${stop(0, "white", 0.9)}${stop(1, "white", 0)}</radialGradient>`,
  );
  const puffs = CLOUD_PUFFS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join("");
  let keyframes = "";
  const pieces = CLOUD_WIDTHS.map((width, i) => {
    const name = `cloud-wander-${i}`;
    keyframes += wanderKeyframes(name, random);
    // Alternate clouds between the top and bottom edges so the middle stays clear.
    const top = i % 2 === 0 ? -8 + random() * 16 : 70 + random() * 18;
    const duration = 36 + random() * 24;
    const style = [
      `left:${round(random() * 100 - 20)}vw`,
      `top:${round(top)}vh`,
      `width:${width}px`,
      `height:${round(width * 0.47)}px`,
      `animation:${name} ${round(duration)}s ease-in-out ${round(-random() * duration)}s infinite alternate`,
    ].join(";");
    return (
      `<svg class="deco-piece cloud" viewBox="0 0 300 140" style="${style}">` +
      `<g fill="url(#cloud-body)">${puffs}<ellipse cx="150" cy="110" rx="122" ry="22" /></g>` +
      `<ellipse cx="140" cy="62" rx="80" ry="34" fill="url(#cloud-shine)" /></svg>`
    );
  });
  return gradients + `<style>${keyframes}</style>` + pieces.join("");
}

/** An uneven swell made of three sine waves whose shape repeats every 800 units, so it can loop seamlessly. */
function swellPath(baseline: number, height: number, phase: number): string {
  const y = (x: number) =>
    baseline -
    height *
      (0.55 * Math.sin((2 * Math.PI * x) / 800 + phase) +
        0.3 * Math.sin((2 * Math.PI * x) / 400 + phase * 2 + 1) +
        0.15 * Math.sin((2 * Math.PI * x) / 200 + phase * 3 + 2));
  let path = `M0 ${round(y(0))}`;
  for (let x = 8; x <= 1600; x += 8) path += `L${x} ${round(y(x))}`;
  return path;
}

function waves(): string {
  const gradients = defs(
    `<linearGradient id="wave-water" x1="0" y1="0" x2="0" y2="1">` +
      `${stop(0, lighter(20), 0.55)}${stop(1, DECO, 0.2)}</linearGradient>`,
  );
  const layer = (className: string, baseline: number, height: number, phase: number) => {
    const crest = swellPath(baseline, height, phase);
    return (
      `<div class="wave-bob ${className}"><svg class="wave" viewBox="0 0 1600 220" preserveAspectRatio="none">` +
      `<path class="wave-water" d="${crest}V220H0Z" /><path class="wave-foam" d="${crest}" /></svg></div>`
    );
  };
  const set = (className: string, phase: number) =>
    `<div class="waves ${className}">` +
    `${layer("wave-back", 70, 26, phase)}${layer("wave-middle", 110, 22, phase + 2)}${layer("wave-front", 150, 18, phase + 4)}</div>`;
  // The top set is the same water turned upside down, with a different phase so it doesn't mirror the bottom.
  return gradients + set("waves-bottom", 0) + set("waves-top", 1);
}

function bambooSide(): string {
  const stalks = [
    { x: 8, width: 9, top: 380, nodeGap: 110 },
    { x: 24, width: 15, top: 20, nodeGap: 130 },
    { x: 60, width: 11, top: 210, nodeGap: 120 },
  ];
  let markup = "";
  for (const { x, width, top, nodeGap } of stalks) {
    markup += `<rect class="stalk" x="${x}" y="${top}" width="${width}" height="${800 - top}" rx="${width / 2}" />`;
    for (let y = 800 - nodeGap; y > top + 30; y -= nodeGap) {
      markup += `<rect class="node" x="${x - 1}" y="${y}" width="${width + 2}" height="4" rx="2" />`;
    }
  }
  const clusters = [
    { x: 38, y: 150, angles: [-40, -15, 10, 30], duration: 6 },
    { x: 24, y: 280, angles: [160, 185, 205], duration: 7.5 },
    { x: 70, y: 330, angles: [-35, -5, 25], duration: 6.5 },
    { x: 38, y: 480, angles: [-25, 5, 35], duration: 8 },
    { x: 16, y: 560, angles: [170, 200], duration: 7 },
  ];
  for (const { x, y, angles, duration } of clusters) {
    const leaves = angles
      .map(
        (angle, i) =>
          `<g transform="rotate(${angle})"><path class="leaf" d="${leafPath(70 - i * 6, 9)}" /><path class="midrib" d="M2 0H${60 - i * 6}" /></g>`,
      )
      .join("");
    markup += `<g transform="translate(${x} ${y})"><g class="flutter" style="animation-duration:${duration}s">${leaves}</g></g>`;
  }
  return markup;
}

function bamboo(): string {
  const gradients = defs(
    `<linearGradient id="bamboo-stalk" x1="0" y1="0" x2="1" y2="0">` +
      `${stop(0, darker(30), 0.9)}${stop(0.45, lighter(35), 0.85)}${stop(1, darker(35), 0.9)}</linearGradient>` +
      `<linearGradient id="bamboo-leaf" x1="0" y1="0" x2="1" y2="0">` +
      `${stop(0, darker(30), 0.9)}${stop(1, lighter(25), 0.8)}</linearGradient>`,
  );
  const side = (className: string) =>
    `<svg class="deco-piece bamboo ${className}" viewBox="0 0 140 800" preserveAspectRatio="xMinYMax meet">` +
    `<g class="sway">${bambooSide()}</g></svg>`;
  return gradients + side("bamboo-left") + side("bamboo-right");
}

function treeShadow(): string {
  const random = seededRandom(7);
  const branches = [
    [300, 0, 220, 80, 70, 170],
    [300, 60, 230, 160, 140, 270],
    [240, 0, 170, 30, 40, 60],
    [300, 130, 270, 210, 230, 300],
  ];
  const groups = ["", ""];
  branches.forEach(([x0, y0, cx, cy, x1, y1], index) => {
    let markup = `<path class="branch" d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" />`;
    for (let t = 0.12; t <= 1; t += 0.06) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
      for (const side of [-1, 1]) {
        const angle = 120 + side * 55 + (random() - 0.5) * 60;
        const length = 22 + random() * 20;
        markup += `<path class="shadow-leaf" transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})" d="${leafPath(length, length * 0.32)}" />`;
      }
    }
    groups[index % 2] += markup;
  });
  const corner = (className: string) =>
    `<svg class="deco-piece tree-shadow ${className}" viewBox="0 0 300 300">` +
    `<g class="sway">${groups[0]}</g><g class="sway sway-slow">${groups[1]}</g></svg>`;
  return corner("tree-top-right") + corner("tree-bottom-left");
}

function snow(): string {
  const random = seededRandom(42);
  let markup = "";
  for (let i = 0; i < 70; i++) {
    const size = round(4 + random() ** 2 * 12);
    const duration = round(9 + random() * 11);
    const style = [
      `left:${round(random() * 100)}%`,
      `--y:${round(random() * 100)}vh`,
      `--drift:${round((random() - 0.5) * 120)}px`,
      `width:${size}px`,
      `height:${size}px`,
      `animation-duration:${duration}s`,
      `animation-delay:${round(-random() * duration)}s`,
    ].join(";");
    // Small flakes look farther away, so they're blurred a little.
    markup += `<span class="flake${size < 6 ? " far" : ""}" style="${style}"></span>`;
  }
  return markup;
}

const DECORATION_MARKUP: Record<DecorationId, () => string> = {
  none: () => "",
  ripples,
  clouds,
  waves,
  bamboo,
  "tree-shadow": treeShadow,
  snow,
};

/** SVG and HTML for an edge decoration; built from fixed shapes only, never from user input. */
export function decorationMarkup(id: DecorationId): string {
  return DECORATION_MARKUP[id]();
}
