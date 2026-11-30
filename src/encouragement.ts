import type { ArtStyleId, ThemeId } from "./appearance";

/** Whose mood a celebration takes: an art style's own, or in Classic the color theme's. */
export type Mood = ThemeId | Exclude<ArtStyleId, "classic">;

interface Celebration {
  messages: string[];
  /** Encouragement shown with the confetti at each 25-minute focus milestone: praise, and what the work is building. */
  milestones: string[];
}

/**
 * Each color theme and each art style celebrates in its own mood; the symbol above the message comes from the style
 * (see `.done-mark`).
 */
const CELEBRATIONS: Record<Mood, Celebration> = {
  blush: {
    messages: [
      "Blooming beautifully!",
      "Another petal in your garden.",
      "Sweet work, you did it!",
      "Look at you blossom!",
      "Done, and doing lovely.",
      "One more bloom for today.",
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
    messages: [
      "Growing stronger with every task.",
      "Steady roots, steady progress.",
      "Another leaf on your tree!",
      "Fresh and finished.",
      "Calm, grounded, and done.",
      "Little by little, you're thriving.",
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
    messages: [
      "Calm, steady, and done.",
      "A gentle win. You did it!",
      "Peacefully finished.",
      "Dreamy work today.",
      "Soft focus, real progress.",
      "One more done, breathe it in.",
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
    messages: [
      "Another wave conquered!",
      "Smooth sailing, you did it!",
      "Riding the tide of progress.",
      "Deep focus, deep progress.",
      "Shore reached! Well done.",
      "Making waves today!",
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
    messages: [
      "Done! You've earned a cozy break.",
      "Freshly brewed progress.",
      "Warm and well done!",
      "That deserves a sip of something nice.",
      "Smooth as a latte. Finished!",
      "One more done, perfectly roasted.",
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
    messages: [
      "Another page written.",
      "Signed, sealed, and done.",
      "Bold strokes, real progress.",
      "One more chapter finished.",
      "Inked into today's story.",
      "Clean lines, clear mind. Done!",
    ],
    milestones: [
      "Great job! Your effort is leaving its mark.",
      "You're the author of your own future.",
      "You're writing your own story, one page at a time.",
      "This effort will matter. Keep going!",
      "Look at the progress you've made!",
    ],
  },
  surrealism: {
    messages: [
      "Time melted, and the task is done.",
      "Dreamed it, then did it.",
      "Another impossible thing, made real.",
      "The clocks may drip, but you finished.",
      "Done, as if in a dream.",
      "Reality bends to your focus.",
    ],
    milestones: [
      "Time is soft, but your focus is solid.",
      "You're painting your dream into being.",
      "Keep going; the dream is taking shape.",
      "Every minute here makes the impossible possible.",
      "Wonderful work. Stay in this dream a little longer.",
    ],
  },
  artNouveau: {
    messages: [
      "Finished, with grace.",
      "Another bloom on the vine.",
      "Done, as lovely as a lily.",
      "Your work unfurls beautifully.",
      "One more flourish, complete.",
      "Gracefully done.",
    ],
    milestones: [
      "Your effort is growing like a vine.",
      "Beautiful focus. Keep unfolding.",
      "Every minute adds another petal.",
      "You're shaping something elegant.",
      "Lovely work. Let it keep blooming.",
    ],
  },
  popArt: {
    messages: [
      "POW! Task down!",
      "WHAM! Done and dusted!",
      "BOOM! Another one finished!",
      "ZAP! You crushed it!",
      "BAM! Hero move!",
      "KAPOW! That's a wrap!",
    ],
    milestones: [
      "WOW! Look at that focus!",
      "Super effort! Keep it up!",
      "You're the hero of this story!",
      "Nice! Every minute counts!",
      "Amazing! Keep the streak going!",
    ],
  },
  cubism: {
    messages: [
      "Every piece fell into place.",
      "Done, from every angle.",
      "Another fragment of the picture, finished.",
      "You put it all together.",
      "Seen from all sides: complete.",
      "One more plane in the composition.",
    ],
    milestones: [
      "Piece by piece, it's coming together.",
      "You're building the picture, one plane at a time.",
      "Great focus. Every angle counts.",
      "Your effort is reshaping the whole.",
      "Keep going. The full picture is near.",
    ],
  },
  artDeco: {
    messages: [
      "Finished in style.",
      "Another floor added to your skyline.",
      "Polished to a golden shine.",
      "Done, with a touch of glamour.",
      "A gilded little victory.",
      "Sleek, elegant, and complete.",
    ],
    milestones: [
      "Your skyline is rising.",
      "Golden focus. Keep shining.",
      "You're building something grand.",
      "Every minute adds a gleam of gold.",
      "Superb work. Keep climbing.",
    ],
  },
  impressionism: {
    messages: [
      "A bright moment, captured.",
      "Another stroke of light on the canvas.",
      "Done, like sunlight on water.",
      "A lovely day's work.",
      "You caught the moment. Finished!",
      "Soft light, real progress.",
    ],
    milestones: [
      "Your work glows like afternoon light.",
      "Every minute adds a little color.",
      "Beautiful focus. Keep painting.",
      "You're filling your canvas with light.",
      "Lovely. Stay in this light a while.",
    ],
  },
  inkWash: {
    messages: [
      "One more stroke on the scroll.",
      "Done, with a steady brush.",
      "Calm hand, clear mind, finished.",
      "The ink has dried on another task.",
      "Like a crane in flight, complete.",
      "Quietly, beautifully done.",
    ],
    milestones: [
      "Steady as a brush on silk.",
      "Each minute is a stroke of ink.",
      "Calm focus. Let the brush keep moving.",
      "You're painting your path, stroke by stroke.",
      "Well done. Breathe, and keep flowing.",
    ],
  },
  ukiyoe: {
    messages: [
      "Another view of Mount Fuji, done.",
      "You rode that wave to the end.",
      "Finished, as calm as Fuji.",
      "One more print pulled from the block.",
      "Done. Even the cats approve.",
      "The wave broke, and you held steady.",
    ],
    milestones: [
      "Steady, like Fuji behind the wave.",
      "Every minute carves the block a little deeper.",
      "Ride the wave. You're doing great.",
      "Calm focus, strong current. Keep going.",
      "The cats are watching you work. Keep it up!",
    ],
  },
};

export function randomEncouragement(mood: Mood, random: () => number = Math.random): string {
  const { messages } = CELEBRATIONS[mood];
  return messages[Math.floor(random() * messages.length)];
}

export function milestonePhrase(mood: Mood, random: () => number = Math.random): string {
  const { milestones } = CELEBRATIONS[mood];
  return milestones[Math.floor(random() * milestones.length)];
}
