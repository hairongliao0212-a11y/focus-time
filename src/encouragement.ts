const MESSAGES = [
  "You did it! 🎉",
  "Another one done. You're on a roll! 🌟",
  "Look at you go! 💪",
  "That's real progress. Be proud! ✨",
  "Finished! Your future self says thanks. 🙌",
  "Done and dusted! 🌈",
  "Focus mode: mastered. 🧠",
];

export function randomEncouragement(random: () => number = Math.random): string {
  return MESSAGES[Math.floor(random() * MESSAGES.length)];
}
