import type { ThemeId } from "./appearance";

interface Celebration {
  /** The large emoji that wiggles above the message. */
  emoji: string;
  messages: string[];
}

/** Each theme celebrates in its own mood. */
const CELEBRATIONS: Record<ThemeId, Celebration> = {
  blush: {
    emoji: "🌸",
    messages: [
      "Blooming beautifully! 🌷",
      "Another petal in your garden. 🌸",
      "Sweet work, you did it! 💗",
      "Look at you blossom! 🌺",
      "Done, and doing lovely. 🎀",
      "One more bloom for today. 💐",
    ],
  },
  sage: {
    emoji: "🌿",
    messages: [
      "Growing stronger with every task. 🌱",
      "Steady roots, steady progress. 🌿",
      "Another leaf on your tree! 🍃",
      "Fresh and finished. 🌱",
      "Calm, grounded, and done. 🪴",
      "Little by little, you're thriving. 🌳",
    ],
  },
  lavender: {
    emoji: "🪻",
    messages: [
      "Calm, steady, and done. 💜",
      "A gentle win. You did it! 🪻",
      "Peacefully finished. ✨",
      "Dreamy work today. 🔮",
      "Soft focus, real progress. 🪻",
      "One more done, breathe it in. 💜",
    ],
  },
  ocean: {
    emoji: "🌊",
    messages: [
      "Another wave conquered! 🐚",
      "Smooth sailing, you did it! ⛵",
      "Riding the tide of progress. 🌊",
      "Deep focus, deep progress. 🐋",
      "Shore reached! Well done. 🏝️",
      "Making waves today! 🌊",
    ],
  },
  latte: {
    emoji: "☕",
    messages: [
      "Done! You've earned a cozy break. 🥐",
      "Freshly brewed progress. ☕",
      "Warm and well done! 🍪",
      "That deserves a sip of something nice. ☕",
      "Smooth as a latte. Finished! 🤎",
      "One more done, perfectly roasted. 🫘",
    ],
  },
  ink: {
    emoji: "🖋️",
    messages: [
      "Another page written. 📜",
      "Signed, sealed, and done. 🖋️",
      "Bold strokes, real progress. 🖌️",
      "One more chapter finished. 📖",
      "Inked into today's story. ✒️",
      "Clean lines, clear mind. Done! 🖋️",
    ],
  },
};

export function celebrationEmoji(theme: ThemeId): string {
  return CELEBRATIONS[theme].emoji;
}

export function randomEncouragement(theme: ThemeId, random: () => number = Math.random): string {
  const { messages } = CELEBRATIONS[theme];
  return messages[Math.floor(random() * messages.length)];
}
