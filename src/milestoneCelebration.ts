import confetti from "canvas-confetti";

const layer = document.querySelector<HTMLDivElement>("#milestone-layer")!;

/** How long the words stay readable before they start to scatter, and how long the whole effect lasts. */
const HOLD_MS = 2200;
const TOTAL_MS = 4600;

/**
 * Light confetti plus a message whose words appear one by one, hold for a moment, then break apart and fall
 * like confetti. It never takes clicks or focus, so it can't interrupt work.
 */
export function celebrateMilestone(words: string[], colors: string[]): void {
  void confetti({
    particleCount: 60,
    spread: 100,
    startVelocity: 22,
    gravity: 0.6,
    scalar: 0.8,
    origin: { y: 0.25 },
    colors,
  });

  const message = document.createElement("p");
  message.className = "milestone";
  words.forEach((word, index) => {
    const piece = document.createElement("span");
    piece.className = "milestone-word";
    piece.textContent = word;
    piece.style.setProperty("--i", index.toString());
    piece.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 220)}px`);
    piece.style.setProperty("--dy", `${Math.round(160 + Math.random() * 260)}px`);
    piece.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 220)}deg`);
    message.append(piece, " ");
  });
  layer.replaceChildren(message);

  window.setTimeout(() => message.classList.add("scatter"), HOLD_MS);
  window.setTimeout(() => message.remove(), TOTAL_MS);
}
