import confetti from "canvas-confetti";
import type { Mood } from "./encouragement";

/**
 * One kind of falling piece in a style's celebration: its outline (an SVG path), its colors, how many fall, and how
 * they move. Each kind is fired separately, so a petal is never painted in a wave's blue.
 */
interface Piece {
  path: string;
  colors: string[];
  count: number;
  /** Size relative to plain confetti. */
  scalar: number;
  /** How fast it falls (plain confetti is 1). */
  gravity: number;
  /** Flat pieces only drift; the others turn over as they fall, like petals. */
  flat: boolean;
}

/** Styles with their own falling pieces; any other style keeps plain confetti in its theme's colors. */
const PIECES: Partial<Record<Mood, Piece[]>> = {
  ukiyoe: [
    {
      // A cherry petal, notched at its tip.
      path: "M5 0C8 2 10 6 8 10C7 12 5 12 5 12C5 12 3 12 2 10C0 6 2 2 5 0ZM5 0L4 2L5 1.5L6 2Z",
      colors: ["#f4c3cf", "#f7d6de", "#eeb1c1"],
      count: 14,
      scalar: 2.6,
      gravity: 0.7,
      flat: false,
    },
    {
      // The curling crest of a wave, as Hokusai drew its claws of foam.
      path: "M0 8C2 2 8 0 12 3C9 2 6 4 7 7C8 5 11 5 12 8Z",
      colors: ["#1f3a5f", "#3d6f8f"],
      count: 6,
      scalar: 2.4,
      gravity: 0.9,
      flat: true,
    },
    {
      // A cat's paw print: a pad and four toes.
      path: "M6 6C8.5 6 10 8 10 9.5C10 11 8 11.5 6 11.5C4 11.5 2 11 2 9.5C2 8 3.5 6 6 6ZM1.5 5.5A1.5 1.7 0 1 0 1.5 5.4ZM4.5 3.5A1.4 1.7 0 1 0 4.5 3.4ZM7.5 3.5A1.4 1.7 0 1 0 7.5 3.4ZM10.5 5.5A1.5 1.7 0 1 0 10.5 5.4Z",
      colors: ["#1c2a3a"],
      count: 4,
      scalar: 2.2,
      gravity: 0.9,
      flat: true,
    },
  ],
};

/** Shapes are made once, the first time they are needed; the confetti library builds them from canvas paths. */
const shapes = new Map<string, confetti.Shape>();

function shapeFor(path: string): confetti.Shape | null {
  // In the test environment there is no canvas, so the library offers no shape-making and plain confetti is used.
  if (typeof confetti.shapeFromPath !== "function") return null;
  let shape = shapes.get(path);
  if (shape === undefined) {
    shape = confetti.shapeFromPath({ path });
    shapes.set(path, shape);
  }
  return shape;
}

/**
 * Celebrates in a style's own way. `big` is the task-done celebration: the pieces drift down across the whole screen
 * from above. Otherwise (the 25-minute message) fewer pieces float up and out from `origin`. Styles without their own
 * pieces get plain confetti in `fallbackColors`.
 */
export function celebrateInStyle(
  mood: Mood,
  big: boolean,
  origin: { x: number; y: number },
  fallbackColors: string[],
): void {
  const pieces = PIECES[mood];
  if (pieces === undefined) {
    void confetti(
      big
        ? { particleCount: 150, spread: 80, origin: { y: 0.7 }, colors: fallbackColors }
        : {
            particleCount: 60,
            spread: 100,
            startVelocity: 22,
            gravity: 0.6,
            scalar: 0.8,
            origin,
            colors: fallbackColors,
          },
    );
    return;
  }
  for (const piece of pieces) {
    const shape = shapeFor(piece.path);
    const common = {
      colors: piece.colors,
      scalar: piece.scalar,
      gravity: piece.gravity,
      flat: piece.flat,
      ticks: 700,
      ...(shape === null ? {} : { shapes: [shape] }),
    };
    if (big) {
      // Three drifts from just above the screen, falling slowly with a little sideways wander.
      for (const x of [0.2, 0.5, 0.8]) {
        void confetti({
          ...common,
          particleCount: Math.round(piece.count / 3),
          angle: 270,
          spread: 100,
          startVelocity: 10,
          drift: (Math.random() - 0.5) * 0.8,
          origin: { x: x + (Math.random() - 0.5) * 0.1, y: -0.05 },
        });
      }
    } else {
      void confetti({
        ...common,
        particleCount: Math.max(2, Math.round(piece.count / 2)),
        spread: 110,
        startVelocity: 14,
        origin,
      });
    }
  }
}
