import confetti from "canvas-confetti";
import { celebrateInStyle } from "./confettiStyles";
import type { Mood } from "./encouragement";

/** How long the words stay readable before they start to scatter, and how long the whole effect lasts. */
const HOLD_MS = 10_000;
const TOTAL_MS = HOLD_MS + 2_400;

/**
 * Where the message shows: a slot in the running task's box in the task list (with the task's id, so it can follow
 * the box when the list is redrawn), or the slot above the task name in the focus view.
 */
export interface MilestonePlace {
  slot: HTMLElement;
  taskId?: string;
}

let timers: number[] = [];
/** The message on screen, and the task whose box holds it (undefined in the focus view). */
let current: { message: HTMLParagraphElement; taskId?: string } | null = null;

function removeMessage(): void {
  for (const timer of timers) window.clearTimeout(timer);
  timers = [];
  current?.message.remove();
  current = null;
}

/** Removes the message and its confetti at once, so nothing is left falling over the next celebration. */
export function clearMilestone(): void {
  removeMessage();
  confetti.reset();
}

/** Puts the message back into a task's box after the task list is redrawn, if it belongs to that task. */
export function placeMilestone(taskId: string, slot: HTMLElement): void {
  if (current?.taskId !== undefined && current.taskId === taskId) slot.append(current.message);
}

/** One word of the message, in its own color, set up to fall in its own direction when the message scatters. */
function colorfulWord(word: string, index: number, color: string): HTMLSpanElement {
  const piece = document.createElement("span");
  piece.className = "milestone-word";
  // Words with numbers in them can be set apart by a style, as Ink wash does, since its brush hand blurs digits.
  if (/\d/.test(word)) piece.classList.add("numeral");
  piece.style.setProperty("--i", index.toString());
  piece.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 220)}px`);
  piece.style.setProperty("--dy", `${Math.round(160 + Math.random() * 260)}px`);
  piece.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 220)}deg`);
  piece.textContent = word;
  piece.style.color = color;
  return piece;
}

/** The confetti bursts from where the message is. */
function confettiOrigin(slot: HTMLElement): { x: number; y: number } {
  const box = slot.getBoundingClientRect();
  return { x: (box.left + box.width / 2) / window.innerWidth, y: box.top / window.innerHeight };
}

/**
 * Light confetti plus a colorful message whose words appear one by one, hold for a moment, then break apart and
 * fall like confetti. It never takes clicks or focus, so it can't interrupt work.
 */
export function celebrateMilestone(
  words: string[],
  colors: string[],
  place: MilestonePlace,
  mood: Mood = "blush",
): void {
  clearMilestone();
  const message = document.createElement("p");
  message.className = "milestone";
  // Each word takes the next color, starting from a random one, so neighbours differ and each message looks fresh.
  const start = Math.floor(Math.random() * colors.length);
  words.forEach((word, index) =>
    message.append(colorfulWord(word, index, colors[(start + index) % colors.length]), " "),
  );
  place.slot.append(message);
  current = { message, taskId: place.taskId };

  celebrateInStyle(mood, false, confettiOrigin(place.slot), colors);

  timers = [
    window.setTimeout(() => message.classList.add("scatter"), HOLD_MS),
    // Once the words have fallen apart, only the message goes; confetti still in the air finishes falling.
    window.setTimeout(removeMessage, TOTAL_MS),
  ];
}
