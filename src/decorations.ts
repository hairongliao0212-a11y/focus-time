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

/** A random wandering path through four waypoints, each up to half the given spread (in vw and vh) from the start. */
function wanderKeyframes(name: string, random: () => number, spreadX: number, spreadY: number): string {
  const steps = [0, 25, 50, 75, 100].map((percent) => {
    const x = percent === 0 ? 0 : round((random() - 0.5) * spreadX);
    const y = percent === 0 ? 0 : round((random() - 0.5) * spreadY);
    return `${percent}%{transform:translate(${x}vw,${y}vh)}`;
  });
  return `@keyframes ${name}{${steps.join("")}}`;
}

const RIPPLE_SPOTS = 7;

/** Ripples like raindrops: spots of different sizes, shapes, and speeds, each drifting on its own path. */
function ripples(random: () => number = Math.random): string {
  const gradients = defs(
    `<radialGradient id="ripple-glow">${stop(0, lighter(40), 0.35)}${stop(1, DECO, 0)}</radialGradient>`,
  );
  let keyframes = "";
  let spots = "";
  for (let i = 0; i < RIPPLE_SPOTS; i++) {
    const size = 220 + random() * 480;
    const flatness = 0.45 + random() * 0.35;
    const ringCount = 2 + Math.floor(random() * 3);
    const spreadSeconds = 5 + random() * 7;
    const rings = Array.from({ length: ringCount }, (_, ring) => {
      const delay = -(ring * spreadSeconds) / ringCount - random() * 1.5;
      return (
        `<g class="ring" style="animation-duration:${round(spreadSeconds)}s;animation-delay:${round(delay)}s">` +
        `<ellipse class="ring-light" rx="100" ry="${round(100 * flatness)}" />` +
        `<ellipse class="ring-dark" rx="95" ry="${round(95 * flatness)}" /></g>`
      );
    }).join("");

    // Keep spots toward the left and right edges, at any height.
    const x = random() < 0.5 ? -10 + random() * 35 : 75 + random() * 35;
    const y = -10 + random() * 120;
    const name = `ripple-drift-${i}`;
    keyframes += wanderKeyframes(name, random, 20, 16);
    const driftSeconds = 30 + random() * 25;
    const style = [
      `left:calc(${round(x)}vw - ${round(size / 2)}px)`,
      `top:calc(${round(y)}vh - ${round(size / 2)}px)`,
      `width:${round(size)}px`,
      `height:${round(size)}px`,
      `animation:${name} ${round(driftSeconds)}s ease-in-out ${round(-random() * driftSeconds)}s infinite alternate`,
    ].join(";");
    spots +=
      `<svg class="deco-piece ripple" viewBox="-150 -150 300 300" style="${style}">` +
      `<ellipse rx="70" ry="${round(70 * flatness)}" fill="url(#ripple-glow)" />${rings}</svg>`;
  }
  return gradients + `<style>${keyframes}</style>` + spots;
}

/** A one-of-a-kind cloud shape: a row of puffs, tallest in the middle, over a lumpy, mostly flat base. */
function cloudShape(random: () => number): string {
  const puffy = random() < 0.65;
  const base = 125;
  let body = "";
  // Small uneven puffs make a soft, slightly lumpy base instead of a hard flat edge.
  for (let i = 0, count = 5 + Math.floor(random() * 3); i < count; i++) {
    const radius = (puffy ? 16 : 10) + random() * 10;
    const x = 55 + (i / (count - 1)) * 190 + (random() - 0.5) * 20;
    body += `<circle cx="${round(x)}" cy="${round(base - radius * 0.45)}" r="${round(radius)}" />`;
  }
  let tallest = { x: 150, y: base };
  const puffCount = 6 + Math.floor(random() * 6);
  for (let i = 0; i < puffCount; i++) {
    const t = (i + 0.5) / puffCount;
    const bell = Math.sin(Math.PI * t);
    const radius = (puffy ? 20 + bell * 40 : 12 + bell * 16) * (0.75 + random() * 0.5);
    const x = 40 + t * 220 + (random() - 0.5) * 22;
    // Every puff sits on the base, so none hangs below it.
    const y = Math.min(base - radius * 0.5, base - radius * (puffy ? 0.55 : 0.3) - bell * (puffy ? 22 : 5) + (random() - 0.5) * 10);
    if (y - radius < tallest.y) tallest = { x, y: y - radius };
    body += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(radius)}" />`;
  }
  if (puffy) {
    for (let i = 0, extra = 1 + Math.floor(random() * 3); i < extra; i++) {
      const radius = 22 + random() * 20;
      const x = 95 + random() * 110;
      const y = base - 62 - random() * 24;
      if (y - radius < tallest.y) tallest = { x, y: y - radius };
      body += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(radius)}" />`;
    }
  }
  const flip = random() < 0.5 ? ` transform="translate(300 0) scale(-1 1)"` : "";
  return (
    `<g${flip}><g fill="url(#cloud-body)">${body}</g>` +
    `<ellipse cx="${round(tallest.x)}" cy="${round(tallest.y + 30)}" rx="70" ry="28" fill="url(#cloud-shine)" /></g>`
  );
}

/** Cloud distances, far to near: far clouds are small, pale, hazy, and slow; near ones large, solid, and quicker. */
const CLOUD_DEPTHS = [
  { name: "far", count: 6, minWidth: 110, maxWidth: 190, spreadX: 30, spreadY: 30, minSeconds: 70, maxSeconds: 100 },
  { name: "mid", count: 4, minWidth: 230, maxWidth: 330, spreadX: 60, spreadY: 45, minSeconds: 45, maxSeconds: 65 },
  { name: "near", count: 3, minWidth: 440, maxWidth: 600, spreadX: 100, spreadY: 55, minSeconds: 28, maxSeconds: 40 },
];

function clouds(random: () => number = Math.random): string {
  const gradients = defs(
    // One gradient across the whole cloud (not per puff), so it's lit from above as a single mass.
    `<linearGradient id="cloud-body" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="145">` +
      `${stop(0, lighter(85), 0.95)}${stop(0.6, lighter(60), 0.88)}${stop(1, lighter(30), 0.8)}</linearGradient>` +
      `<radialGradient id="cloud-shine" cx="0.5" cy="0.4" r="0.5">${stop(0, "white", 0.85)}${stop(1, "white", 0)}</radialGradient>`,
  );
  let keyframes = "";
  let pieces = "";
  let index = 0;
  for (const { name, count, minWidth, maxWidth, spreadX, spreadY, minSeconds, maxSeconds } of CLOUD_DEPTHS) {
    for (let i = 0; i < count; i++, index++) {
      const width = minWidth + random() * (maxWidth - minWidth);
      const animation = `cloud-wander-${index}`;
      // About half the clouds drift mostly up and down; the rest diagonally or sideways.
      const mostlyVertical = random() < 0.5;
      keyframes += wanderKeyframes(animation, random, mostlyVertical ? spreadX * 0.3 : spreadX, spreadY);
      // Spread starting heights across the top, middle, and bottom; near clouds stay at the top or bottom edges.
      const band = name === "near" ? index % 2 : index % 3;
      const top = [-10 + random() * 18, 68 + random() * 22, 28 + random() * 30][band];
      const left = name === "near" ? [-25, 60, 20][i] + random() * 20 : random() * 100 - 15;
      const duration = minSeconds + random() * (maxSeconds - minSeconds);
      const style = [
        `left:${round(left)}vw`,
        `top:${round(top)}vh`,
        `width:${round(width)}px`,
        `height:${round(width * 0.55)}px`,
        `animation:${animation} ${round(duration)}s ease-in-out ${round(-random() * duration)}s infinite alternate`,
      ].join(";");
      pieces += `<svg class="deco-piece cloud cloud-${name}" viewBox="0 0 300 165" style="${style}">${cloudShape(random)}</svg>`;
    }
  }
  for (const corner of ["bottom-left", "bottom-right", "top-left", "top-right"]) {
    const animation = `cloud-bank-${corner}`;
    keyframes += wanderKeyframes(animation, random, 6, 4);
    const duration = 40 + random() * 20;
    pieces +=
      `<div class="cloud-bank bank-${corner}" style="animation:${animation} ${round(duration)}s ease-in-out ${round(-random() * duration)}s infinite alternate">` +
      `<svg viewBox="0 0 600 400">${cloudBank(random)}</svg></div>`;
  }
  return gradients + `<style>${keyframes}</style>` + pieces;
}

/**
 * Clouds piled around the bottom-left corner of a 600×400 box, like the view from a plane window.
 * CSS flips it for the other corners.
 */
function cloudBank(random: () => number): string {
  const placed: { x: number; y: number; scale: number }[] = [];
  // A ring of clouds curving around the corner, biggest on the diagonal.
  for (let i = 0; i < 5; i++) {
    const angle = (i / 4) * (Math.PI / 2);
    const distance = 220 + random() * 80;
    placed.push({
      x: Math.cos(angle) * distance,
      y: 400 - Math.sin(angle) * distance,
      scale: 0.9 + Math.sin(angle * 2) * 0.5 + random() * 0.3,
    });
  }
  // Large clouds filling the corner itself.
  placed.push({ x: 60 + random() * 40, y: 340 - random() * 30, scale: 1.7 + random() * 0.3 });
  placed.push({ x: 150 + random() * 60, y: 380, scale: 1.4 + random() * 0.3 });
  return placed
    .map(({ x, y, scale }) => {
      // Each cloud in the pile sways a little on its own, so the bank billows instead of sliding as one block.
      const duration = 5 + random() * 5;
      const sway = [
        `--sway-x:${round(20 + random() * 25)}px`,
        `--sway-y:${round(10 + random() * 15)}px`,
        `animation-duration:${round(duration)}s`,
        `animation-delay:${round(-random() * duration)}s`,
      ].join(";");
      return (
        `<g transform="translate(${round(x - 150 * scale)} ${round(y - 100 * scale)}) scale(${round(scale * 100) / 100})">` +
        `<g class="bank-sway" style="${sway}">${cloudShape(random)}</g></g>`
      );
    })
    .join("");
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

/** Bamboo depth layers, drawn far to near: far stalks are thin and hazy, near ones thick and leafy. */
const BAMBOO_LAYERS = [
  { name: "far", count: 10, minWidth: 3.5, maxWidth: 6, maxX: 250, leafLength: 26, clusters: 1 },
  { name: "mid", count: 6, minWidth: 8, maxWidth: 12, maxX: 220, leafLength: 44, clusters: 2 },
  { name: "near", count: 3, minWidth: 17, maxWidth: 25, maxX: 110, leafLength: 70, clusters: 3 },
];

function bambooLeafCluster(x: number, y: number, facingRight: boolean, leafLength: number, random: () => number): string {
  const leafCount = 3 + Math.floor(random() * 3);
  let leaves = "";
  for (let i = 0; i < leafCount; i++) {
    const droop = 15 + random() * 50;
    const angle = facingRight ? droop : 180 - droop;
    const length = leafLength * (0.75 + random() * 0.35);
    leaves +=
      `<g transform="rotate(${round(angle)})"><path class="leaf" d="${leafPath(length, length * 0.13)}" />` +
      `<path class="midrib" d="M2 0H${round(length * 0.85)}" /></g>`;
  }
  const duration = round(5 + random() * 4);
  return `<g transform="translate(${round(x)} ${round(y)})"><g class="flutter" style="animation-duration:${duration}s">${leaves}</g></g>`;
}

/** One side of the bamboo forest, with stalks leaning slightly and extending past the top of the screen. */
function bambooForestSide(seed: number): string {
  const random = seededRandom(seed);
  return BAMBOO_LAYERS.map(({ name, count, minWidth, maxWidth, maxX, leafLength, clusters }) => {
    let layer = "";
    for (let i = 0; i < count; i++) {
      const width = minWidth + random() * (maxWidth - minWidth);
      const x = random() * maxX;
      const lean = (random() - 0.5) * 5;
      const nodeGap = 70 + width * 6;
      // Stalks run past both the top and bottom of the screen, so neither end is ever visible.
      let stalk = `<rect class="stalk" x="${round(x)}" y="-60" width="${round(width)}" height="1160" rx="1" />`;
      for (let y = 1000 - nodeGap * (0.5 + random()); y > -40; y -= nodeGap) {
        stalk += `<rect class="node" x="${round(x - 0.8)}" y="${round(y)}" width="${round(width + 1.6)}" height="${round(Math.max(2, width / 5))}" rx="1" />`;
      }
      for (let c = 0; c < clusters; c++) {
        if (name === "far" && random() < 0.4) continue;
        const facingRight = random() < 0.5;
        stalk += bambooLeafCluster(facingRight ? x + width : x, 40 + random() * 560, facingRight, leafLength, random);
      }
      // Each stalk sways on its own random rhythm, so the grove never moves in step.
      const duration = 5 + random() * 6;
      const swayStyle = [
        `transform-origin:${round(x + width / 2)}px 1000px`,
        `animation-duration:${round(duration)}s`,
        `animation-delay:${round(-random() * duration)}s`,
      ].join(";");
      layer += `<g transform="rotate(${round(lean)} ${round(x)} 1000)"><g class="stalk-sway" style="${swayStyle}">${stalk}</g></g>`;
    }
    return `<g class="bamboo-${name}">${layer}</g>`;
  }).join("");
}

function bamboo(): string {
  const gradients = defs(
    `<linearGradient id="bamboo-stalk" x1="0" y1="0" x2="1" y2="0">` +
      `${stop(0, darker(30), 0.9)}${stop(0.45, lighter(35), 0.85)}${stop(1, darker(35), 0.9)}</linearGradient>` +
      `<linearGradient id="bamboo-leaf" x1="0" y1="0" x2="1" y2="0">` +
      `${stop(0, darker(30), 0.9)}${stop(1, lighter(25), 0.8)}</linearGradient>` +
      `<filter id="bamboo-haze-far"><feGaussianBlur stdDeviation="1.6" /></filter>` +
      `<filter id="bamboo-haze-mid"><feGaussianBlur stdDeviation="0.5" /></filter>`,
  );
  const side = (className: string, seed: number) =>
    `<svg class="deco-piece bamboo ${className}" viewBox="0 0 260 1000" preserveAspectRatio="xMinYMax slice">` +
    `${bambooForestSide(seed)}</svg>`;
  // A soft mist down the middle keeps the forest at the edges and the text readable.
  return gradients + side("bamboo-left", 11) + side("bamboo-right", 23) + `<div class="forest-mist"></div>`;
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
