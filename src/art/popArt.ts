/**
 * Pop art: the page as a printed comic. Ben-Day dots over sunny yellow, with three different frames holding everyday
 * study objects (a striped panel with a lightning bolt, a target with an alarm clock, a slanted panel of growing dots
 * with a coffee mug), a starburst, a cloud explosion, and thick black outlines with hard shadows. Original drawings in
 * the spirit of the movement. Colors come from popArt.css, so the night version only changes colors.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** A starburst with `points` spikes around (50, 50) in a 100 × 100 box, alternating long and short rays. */
function burstPath(points: number, outer = 48, inner = 30): string {
  const corners = Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${round(50 + radius * Math.cos(angle))} ${round(50 + radius * Math.sin(angle))}`;
  });
  return `M${corners.join("L")}Z`;
}

/** A starburst shouting a comic word, in two colors with a thick black outline. */
function burst(className: string, word: string, points: number): string {
  return `
  <svg class="pop-burst ${className}" viewBox="0 0 100 100">
    <path class="pop-burst-outer" d="${burstPath(points)}"/>
    <path class="pop-burst-inner" d="${burstPath(points, 36, 24)}"/>
    <text class="pop-burst-word" x="50" y="58">${word}</text>
  </svg>`;
}

/** Comic action lines bursting from the center of a 100 × 200 panel, as thin black wedges. */
function actionLines(): string {
  return Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const spread = 0.035;
    const far = 160;
    const [x1, y1] = [50 + far * Math.cos(angle - spread), 100 + far * Math.sin(angle - spread)];
    const [x2, y2] = [50 + far * Math.cos(angle + spread), 100 + far * Math.sin(angle + spread)];
    return `M${50 + round(18 * Math.cos(angle))} ${100 + round(18 * Math.sin(angle))}L${round(x1)} ${round(y1)}L${round(x2)} ${round(y2)}Z`;
  }).join("");
}

/** A burst of focus: action lines and a big lightning bolt, for the cyan panel. */
const LIGHTNING = `
  <svg class="pop-panel-art" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">
    <path class="pop-action-lines" d="${actionLines()}"/>
    <path class="pop-bolt-shadow" d="M60 46L30 112H52L38 166L78 88H56L70 46Z" transform="translate(2.5 2.5)"/>
    <path class="pop-bolt" d="M60 46L30 112H52L38 166L78 88H56L70 46Z"/>
  </svg>`;

/** A pop-art alarm clock ringing, with dot shading and motion lines, for the center of the target. */
const ALARM_CLOCK = `
  <svg x="52" y="40" width="96" height="116" viewBox="0 0 100 120">
    <path class="pop-motion" d="M14 26L6 20M12 36L3 34M86 26L94 20M88 36L97 34"/>
    <path class="pop-ink-fill" d="M30 98L22 110M70 98L78 110"/>
    <circle class="pop-object" cx="28" cy="26" r="11"/>
    <circle class="pop-object" cx="72" cy="26" r="11"/>
    <rect class="pop-ink-fill" x="47" y="18" width="6" height="12"/>
    <circle class="pop-object" cx="50" cy="66" r="36"/>
    <path class="pop-shading" d="M80 50A36 36 0 0 1 32 97A32 32 0 0 0 80 50Z"/>
    <circle class="pop-face" cx="50" cy="66" r="28"/>
    <path class="pop-hand" d="M50 66V46M50 66L64 74"/>
    <circle class="pop-ink-fill" cx="50" cy="66" r="3"/>
  </svg>`;

/**
 * A coffee cup on its saucer, inked like a comic panel: a red cup with white highlight streaks, a solid black shadow,
 * dot shading where light fades, and steam drawn as thick outlined curls, for the slanted lime panel.
 */
const COFFEE_MUG = `
  <svg x="40" y="4" width="132" height="134" viewBox="0 0 100 102">
    <path class="pop-steam-outline" d="M40 23C33 16 47 12 41 4M58 23C51 16 65 12 59 4"/>
    <path class="pop-steam" d="M40 23C33 16 47 12 41 4M58 23C51 16 65 12 59 4"/>
    <path class="pop-ink-fill" d="M4 88A46 11 0 0 0 96 88L95 92A46 12 0 0 1 5 92Z"/>
    <ellipse class="pop-object" cx="50" cy="88" rx="46" ry="11"/>
    <ellipse class="pop-saucer-ring" cx="50" cy="87" rx="27" ry="6"/>
    <path class="pop-handle-outline" d="M76 40C97 38 97 70 74 72"/>
    <path class="pop-handle" d="M76 40C97 38 97 70 74 72"/>
    <path class="pop-cup" d="M18 30L24 80C25 87 34 90 50 90C66 90 75 87 76 80L82 30Z"/>
    <path class="pop-shading" d="M54 34H68C70 50 70 80 63 89.5L57 90C61 76 61 52 54 34Z"/>
    <path class="pop-ink-fill" d="M68 30H82L76 80C75 86 70 88.5 63 89.5C70 80 70 50 68 30Z"/>
    <path class="pop-highlight" d="M27 40L30.5 74M35 40L36.2 56"/>
    <ellipse class="pop-object" cx="50" cy="30" rx="32" ry="8"/>
    <ellipse class="pop-coffee" cx="50" cy="31" rx="26" ry="5.5"/>
    <path class="pop-highlight pop-highlight-thin" d="M34 30Q42 27 50 27.5"/>
  </svg>`;

/** A target roundel, a classic pop motif: rings of pink, yellow, cyan and red with the alarm clock at its center. */
const TARGET = `
  <svg class="pop-target" viewBox="-6 -6 212 212">
    <circle class="pop-target-shadow" cx="103" cy="103" r="96"/>
    <circle class="pop-ring pop-ring-pink" cx="100" cy="100" r="96"/>
    <circle class="pop-ring pop-ring-yellow" cx="100" cy="100" r="78"/>
    <circle class="pop-ring pop-ring-cyan" cx="100" cy="100" r="60"/>
    <circle class="pop-ring pop-ring-white" cx="100" cy="100" r="44"/>
    ${ALARM_CLOCK}
    <text class="pop-label" x="100" y="38" transform="rotate(-6 100 30)">RING!</text>
  </svg>`;

/** A slanted lime panel whose dots grow from tiny to large toward its lower corner, with the mug inside. */
function slantedPanel(): string {
  const dots = [];
  for (let row = 0; row < 14; row++) {
    for (let column = 0; column < 20; column++) {
      const radius = round(0.4 + ((row + column) / 32) * 3.6);
      dots.push(`<circle cx="${column * 10 + 5}" cy="${row * 10 + 5}" r="${radius}"/>`);
    }
  }
  return `
  <svg class="pop-slant" viewBox="-6 -6 212 152" preserveAspectRatio="none">
    <defs><clipPath id="pop-slant-shape"><path d="M0 16L200 0V140H12Z"/></clipPath></defs>
    <path class="pop-target-shadow" d="M0 16L200 0V140H12Z" transform="translate(3 3)"/>
    <path class="pop-slant-fill" d="M0 16L200 0V140H12Z"/>
    <g class="pop-slant-dots" clip-path="url(#pop-slant-shape)">${dots.join("")}</g>
    <path class="pop-slant-edge" d="M0 16L200 0V140H12Z"/>
    ${COFFEE_MUG}
  </svg>`;
}

/** A puffy, cloud-shaped explosion with round bumps all around, shouting a comic word. */
function cloudExplosion(className: string, word: string): string {
  const bumps = 11;
  const points = Array.from({ length: bumps }, (_, i) => {
    const angle = (i / bumps) * Math.PI * 2;
    return `${round(50 + 34 * Math.cos(angle))} ${round(50 + 30 * Math.sin(angle))}`;
  });
  const outline = `M${points[0]}${points
    .slice(1)
    .concat(points[0])
    .map((point) => `A10 10 0 0 1 ${point}`)
    .join("")}Z`;
  return `
  <svg class="pop-cloud ${className}" viewBox="0 0 100 100">
    <path class="pop-cloud-shadow" d="${outline}" transform="translate(4 4)"/>
    <path class="pop-cloud-body" d="${outline}"/>
    <circle class="pop-cloud-body" cx="88" cy="84" r="5"/>
    <circle class="pop-cloud-body" cx="95" cy="94" r="3"/>
    <text class="pop-burst-word" x="50" y="58">${word}</text>
  </svg>`;
}

/**
 * The scenery: cream paper with halftone corners, a striped comic panel with a lightning bolt, a target with an alarm clock, a
 * slanted panel of growing dots with a coffee mug, one starburst and one cloud explosion.
 */
export function popArtScene(): string {
  return `<div class="pop-scene">
    <svg class="pop-defs" width="0" height="0" aria-hidden="true"><defs>
      <pattern id="pop-dots" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="2.5" r="1.1" fill="#111111"/>
      </pattern>
    </defs></svg>
    <div class="pop-panel">${LIGHTNING}</div>
    ${TARGET}
    ${slantedPanel()}
    ${burst("pop-burst-big", "WOW!", 14)}
    ${cloudExplosion("pop-cloud-small", "ZAP!")}
  </div>`;
}

/**
 * The companion: a comic speech bubble with motion lines beside it, as if it just popped out. Each tap says a new
 * word and pops, shakes, spins or zooms, or shows today's focus time.
 */
export const SPEECH_BUBBLE = {
  label: "A comic speech bubble: tap it",
  reactions: ["pop", "shake", "spin", "zoom", "time"],
  words: ["POW!", "WOW!", "ZAP!", "BAM!", "YES!", "BOOM!", "NICE!", "GO!"],
  markup: `
    <svg viewBox="0 0 160 130" aria-hidden="true">
      <path class="pop-motion-lines" d="M14 36L2 30M12 52H0M14 68L2 74"/>
      <g class="pop-bubble">
        <path class="pop-bubble-shadow" d="M18 20H146V86H70L40 120L48 86H18Z" transform="translate(6 6)"/>
        <path class="pop-bubble-body" d="M18 20H146V86H70L40 120L48 86H18Z"/>
        <text class="art-word" x="82" y="68">POW!</text>
      </g>
    </svg>`,
} as const;
