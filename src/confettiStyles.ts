import confetti from "canvas-confetti";
import type { Mood } from "./encouragement";

/**
 * One kind of falling piece in a style's celebration: pictures cut from the style's own artwork (so they keep its
 * texture instead of looking like flat plastic), how many fall, how big they are, and how they move.
 */
interface Piece {
  /** Images under public/art/, one picked at random for each piece. */
  images: string[];
  count: number;
  /** About how wide each piece is on screen, in pixels. */
  size: number;
  /** How fast it falls (plain confetti is 1). */
  gravity: number;
  /** Flat pieces only drift; the others turn over as they fall, like petals. */
  flat: boolean;
}

/** Styles with their own falling pieces; any other style keeps plain confetti in its theme's colors. */
const PIECES: Partial<Record<Mood, Piece[]>> = {
  ukiyoe: [
    {
      // Cherry petals printed in pink with bokashi (graded ink) on the print's own paper grain.
      images: ["ukiyoe/petal-1.png", "ukiyoe/petal-2.png", "ukiyoe/petal-3.png"],
      count: 15,
      size: 20,
      gravity: 0.6,
      flat: false,
    },
    {
      // Drops of spray cut whole from the dark-blue body of Hokusai's wave.
      images: ["ukiyoe/spray-1.png", "ukiyoe/spray-2.png", "ukiyoe/spray-3.png", "ukiyoe/spray-4.png"],
      count: 9,
      size: 12,
      gravity: 0.8,
      flat: true,
    },
    {
      // A few of Kuniyoshi's own cats, tumbling down among them.
      images: ["ukiyoe/cat-1.png", "ukiyoe/cat-2.png", "ukiyoe/cat-3.png", "ukiyoe/cat-4.png"],
      count: 3,
      size: 34,
      gravity: 0.7,
      flat: true,
    },
  ],
};

/** Each picture is loaded once, the first time it is needed, as a shape the confetti library can draw. */
const shapes = new Map<string, Promise<confetti.Shape | null>>();

function shapeFor(image: string): Promise<confetti.Shape | null> {
  let shape = shapes.get(image);
  if (shape === undefined) {
    shape = loadShape(image);
    shapes.set(image, shape);
  }
  return shape;
}

async function loadShape(image: string): Promise<confetti.Shape | null> {
  // The test environment has no canvas or image decoding; plain confetti is used there.
  if (typeof createImageBitmap !== "function") return null;
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}art/${image}`);
    const bitmap = await createImageBitmap(await response.blob());
    // The library draws every piece as if it were 10 pixels wide, so the picture is scaled to that and centered.
    const scale = 10 / bitmap.width;
    const shape: confetti.Shape = {
      type: "bitmap",
      bitmap,
      matrix: new DOMMatrix([scale, 0, 0, scale, (-bitmap.width * scale) / 2, (-bitmap.height * scale) / 2]),
    };
    return shape;
  } catch {
    return null;
  }
}

function plainConfetti(big: boolean, origin: { x: number; y: number }, colors: string[]): void {
  void confetti(
    big
      ? { particleCount: 150, spread: 80, origin: { y: 0.7 }, colors }
      : { particleCount: 60, spread: 100, startVelocity: 22, gravity: 0.6, scalar: 0.8, origin, colors },
  );
}

/**
 * Celebrates in a style's own way. `big` is the task-done celebration: the pieces drift down across the whole screen
 * from above. Otherwise (the 25-minute message) a few pieces float up and out from `origin`. Styles without their own
 * pieces, or whose pictures can't load, get plain confetti in `fallbackColors`.
 */
export function celebrateInStyle(
  mood: Mood,
  big: boolean,
  origin: { x: number; y: number },
  fallbackColors: string[],
): void {
  const pieces = PIECES[mood];
  if (pieces === undefined) {
    plainConfetti(big, origin, fallbackColors);
    return;
  }
  void Promise.all(pieces.map((piece) => Promise.all(piece.images.map(shapeFor)))).then((loaded) => {
    if (loaded.flat().some((shape) => shape === null)) {
      plainConfetti(big, origin, fallbackColors);
      return;
    }
    pieces.forEach((piece, index) => {
      const common = {
        shapes: loaded[index] as confetti.Shape[],
        scalar: piece.size / 10,
        gravity: piece.gravity,
        flat: piece.flat,
        ticks: 700,
      };
      if (big) {
        // Three drifts from just above the screen, falling slowly with a little sideways wander.
        for (const x of [0.2, 0.5, 0.8]) {
          void confetti({
            ...common,
            particleCount: Math.max(1, Math.round(piece.count / 3)),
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
          particleCount: Math.max(1, Math.round(piece.count / 3)),
          spread: 110,
          startVelocity: 14,
          origin,
        });
      }
    });
  });
}
