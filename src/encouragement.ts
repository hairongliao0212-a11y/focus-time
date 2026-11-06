import type { ThemeId } from "./appearance";

interface Celebration {
  /** The large emoji that wiggles above the message. */
  emoji: string;
  messages: string[];
  /** Encouragement shown with the confetti at each 25-minute focus milestone: praise, and what the work is building. */
  milestones: string[];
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
    milestones: [
      "Great job! Your effort is adding up.",
      "You're building something beautiful for yourself.",
      "Look at you, blooming through it!",
      "Every minute here is a gift to future you.",
      "You're doing so well. Keep going!",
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
    milestones: [
      "Great work! Every minute counts.",
      "You're growing into who you want to be.",
      "Your hard work is taking root.",
      "Every minute is growing something real.",
      "You're stronger than you think. Keep going!",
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
    milestones: [
      "Well done! Keep this calm focus.",
      "You're creating the future you want.",
      "Calm and capable. You've got this.",
      "This quiet effort is shaping your dreams.",
      "So proud of how you're showing up.",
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
    milestones: [
      "Great job! You're making real waves.",
      "Each minute moves you toward the future you're steering for.",
      "You're riding this wave beautifully!",
      "Every minute carries you closer to your goals.",
      "Look how far you've come already!",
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
    milestones: [
      "Nicely done! Your hard work is paying off.",
      "You're building a future worth savoring.",
      "Look at you go! You've earned this warmth.",
      "Every minute is brewing a brighter future.",
      "You're doing great work. Keep it up!",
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
    milestones: [
      "Great job! Your effort is leaving its mark.",
      "You're the author of your own future.",
      "You're writing your own story, one page at a time.",
      "This effort will matter. Keep going!",
      "Look at the progress you've made!",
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

export function milestonePhrase(theme: ThemeId, random: () => number = Math.random): string {
  const { milestones } = CELEBRATIONS[theme];
  return milestones[Math.floor(random() * milestones.length)];
}
