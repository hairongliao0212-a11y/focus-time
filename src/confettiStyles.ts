import confetti from "canvas-confetti";
import type { Mood } from "./encouragement";

/**
 * Confetti in a style's own colors, for styles that have them: the inks of its artwork rather than the color theme's.
 * Any other style uses its theme's colors.
 */
const PALETTES: Partial<Record<Mood, string[]>> = {
  // The woodblock's inks: Prussian blue, indigo, vermilion, washi, cherry pink and sumi.
  ukiyoe: ["#1f3a5f", "#3d6f8f", "#b5402a", "#efe4cf", "#f4c3cf", "#1c2a3a"],
};

/**
 * Celebrates with confetti. `big` is the task-done celebration, a burst from low on the screen; otherwise (the
 * 25-minute message) a lighter puff from `origin`. Styles with a palette of their own get fewer, slower pieces, so the
 * celebration stays as quiet as the style.
 */
export function celebrateInStyle(
  mood: Mood,
  big: boolean,
  origin: { x: number; y: number },
  themeColors: string[],
): void {
  const palette = PALETTES[mood];
  const colors = palette ?? themeColors;
  const calm = palette !== undefined;
  void confetti(
    big
      ? { particleCount: calm ? 90 : 150, spread: 80, gravity: calm ? 0.8 : 1, origin: { y: 0.7 }, colors }
      : { particleCount: calm ? 40 : 60, spread: 100, startVelocity: 22, gravity: 0.6, scalar: 0.8, origin, colors },
  );
}
