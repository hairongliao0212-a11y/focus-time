import confetti from "canvas-confetti";
import type { Mood } from "./encouragement";

/** How an art style's confetti looks: the colors of its artwork, and the shapes that suit it. */
interface ConfettiLook {
  colors: string[];
  shapes?: confetti.Shape[];
  /** Pop art alone celebrates loudly; every other style keeps its confetti few and slow. */
  lively?: boolean;
}

const LOOKS: Partial<Record<Mood, ConfettiLook>> = {
  // Dusk sky, sand, rust and gold, drifting like the painting's soft light.
  surrealism: { colors: ["#2f3e55", "#b8592c", "#cfe0ea", "#f2dcc4", "#e8c27a"], shapes: ["circle", "square"] },
  // Mucha's rose, sage, olive, cream and gold, falling like petals.
  artNouveau: { colors: ["#c99aab", "#95a27e", "#4f6440", "#f1e6cf", "#b08d4a"], shapes: ["circle"] },
  // Comic-book inks, loud, with stars.
  popArt: {
    colors: ["#ff5fa2", "#2dc5e8", "#ffd23f", "#e8343a", "#111111", "#ffffff"],
    shapes: ["star", "circle"],
    lively: true,
  },
  // The angular shards of a cubist still life, in ochre, umber, slate, blue and charcoal.
  cubism: { colors: ["#c8893f", "#8a5a30", "#7d8a96", "#2f4f6b", "#e9dcc2", "#2b2622"], shapes: ["square"] },
  // Polished gold and its shades, with teal and ivory.
  artDeco: { colors: ["#e9cf86", "#c9a54c", "#a8842e", "#1d4d4f", "#f3ead6"], shapes: ["square"] },
  // Round dabs of paint in the painting's blues, pinks, yellows and greens.
  impressionism: { colors: ["#9fc0e8", "#f0a3bf", "#f5d68c", "#a8d49a", "#e48fa8", "#fbf8f0"], shapes: ["circle"] },
  // Drops of ink in its shades, with the seal's cinnabar and a few plum-blossom pinks.
  inkWash: { colors: ["#1f1d1a", "#4d4740", "#8a8174", "#a8382b", "#f2d7dc"], shapes: ["circle"] },
  // The woodblock's inks: Prussian blue, indigo, vermilion, washi, cherry pink and sumi.
  ukiyoe: { colors: ["#1f3a5f", "#3d6f8f", "#b5402a", "#efe4cf", "#f4c3cf", "#1c2a3a"] },
};

/**
 * Celebrates with confetti. `big` is the task-done celebration, a burst from low on the screen; otherwise (the
 * 25-minute message) a lighter puff from `origin`. Art styles use their own colors and shapes; Classic uses its color
 * theme's. Every style but Pop art gets fewer, slower pieces, so the celebration stays as quiet as the style.
 */
export function celebrateInStyle(
  mood: Mood,
  big: boolean,
  origin: { x: number; y: number },
  themeColors: string[],
): void {
  const look = LOOKS[mood] ?? { colors: themeColors };
  const lively = look.lively === true;
  const common = { colors: look.colors, ...(look.shapes === undefined ? {} : { shapes: look.shapes }) };
  void confetti(
    big
      ? { ...common, particleCount: lively ? 150 : 90, spread: 80, gravity: lively ? 1 : 0.8, origin: { y: 0.7 } }
      : {
          ...common,
          particleCount: lively ? 60 : 40,
          spread: 100,
          startVelocity: 22,
          gravity: 0.6,
          scalar: 0.8,
          origin,
        },
  );
}
