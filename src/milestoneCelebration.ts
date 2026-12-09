import confetti from "canvas-confetti";
import { celebrateInStyle } from "./confettiStyles";
import type { Mood } from "./encouragement";

/**
 * When the words start to scatter: the message's space opens for 0.6 seconds, then the words stay readable for 10,
 * and the whole effect lasts until they have fallen.
 */
const HOLD_MS = 10_600;
/** The words take 2 seconds to fall, the last a little after the first; the space closes once all are gone. */
const TOTAL_MS = HOLD_MS + 2_500;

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

/**
 * The message's box as it stands, and as nothing: no height, padding, border or margin, and in a task's box pulled up
 * over the gap above its row too (that gap comes and goes with the message). Moving between the two opens or closes
 * the message's space smoothly, so the box around it never jumps.
 */
function boxFrames(message: HTMLElement): { full: Keyframe; none: Keyframe } {
  const style = getComputedStyle(message);
  const box = message.closest(".task");
  const gap = box === null ? 0 : parseFloat(getComputedStyle(box).rowGap) || 0;
  return {
    full: {
      // Every element sizes its border box, so this height already holds the padding and border.
      height: `${message.offsetHeight}px`,
      marginTop: style.marginTop,
      marginBottom: style.marginBottom,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      borderTopWidth: style.borderTopWidth,
      borderBottomWidth: style.borderBottomWidth,
      opacity: style.opacity,
    },
    none: {
      height: "0px",
      marginTop: `${-gap}px`,
      marginBottom: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
      borderTopWidth: "0px",
      borderBottomWidth: "0px",
      opacity: 0,
    },
  };
}

/** How long the message's space takes to open before its words start to appear. */
const OPEN_MS = 600;

/** Opens the message's space smoothly, its frame fading in, before the words appear one by one. */
function growIn(message: HTMLElement): void {
  message.style.setProperty("--enter", `${OPEN_MS}ms`);
  if (typeof message.animate !== "function") return;
  const { full, none } = boxFrames(message);
  message.style.overflow = "hidden";
  message.animate([none, { ...full, opacity: 1 }], { duration: OPEN_MS, easing: "ease-in-out" }).finished.then(
    () => message.style.removeProperty("overflow"),
    () => undefined,
  );
}

/**
 * Once its words have fallen, the message fades out while the space it took closes up smoothly, so the task's box
 * shrinks back gently instead of jumping. It closes from however faded it already is (a style may have faded its
 * frame with the words), never flashing back. Where the browser can't animate (as in tests), it simply goes.
 */
function fadeAway(): void {
  const leaving = current?.message;
  for (const timer of timers) window.clearTimeout(timer);
  timers = [];
  current = null;
  if (leaving === undefined) return;
  if (typeof leaving.animate !== "function") {
    leaving.remove();
    return;
  }
  const { full, none } = boxFrames(leaving);
  leaving.style.overflow = "hidden";
  leaving.animate([full, none], { duration: 700, easing: "ease-in-out", fill: "forwards" }).finished.then(
    () => leaving.remove(),
    () => leaving.remove(),
  );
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

/**
 * Moves the message on screen, if there is one, to the view now showing: the focus view's slot (no `taskId`) or a
 * task's box in the list. Without this, a message shown in the list would vanish behind the focus view, and its words
 * would play their entrance again when the list came back.
 */
export function moveMilestone(place: MilestonePlace): void {
  if (current === null) return;
  current.taskId = place.taskId;
  const { message } = current;
  keepAnimationProgress(message, () => place.slot.append(message));
}

/**
 * Moving an element restarts its CSS animations from the beginning, so a message moved while its words were leaving
 * would leave all over again. This notes how far each animation had played, moves the element, then sets the
 * restarted animations back to where they were.
 */
function keepAnimationProgress(element: HTMLElement, move: () => void): void {
  if (typeof element.getAnimations !== "function") {
    move();
    return;
  }
  const played = new Map<string, CSSNumberish | null>();
  const key = (animation: Animation) =>
    animation instanceof CSSAnimation ? `${animation.animationName}|${elementIndex(element, animation)}` : null;
  for (const animation of element.getAnimations({ subtree: true })) {
    const name = key(animation);
    if (name !== null) played.set(name, animation.currentTime);
  }
  move();
  for (const animation of element.getAnimations({ subtree: true })) {
    const name = key(animation);
    const time = name === null ? undefined : played.get(name);
    if (time !== undefined && time !== null) animation.currentTime = time;
  }
}

/** Which element under the message an animation plays on (-1 for the message itself), to match it after a move. */
function elementIndex(message: HTMLElement, animation: Animation): number {
  const target = (animation.effect as KeyframeEffect | null)?.target ?? null;
  return target === message ? -1 : Array.from(message.querySelectorAll("*")).indexOf(target as Element);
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
  // How many words there are, so a style can grade a color across the whole message, word by word.
  message.style.setProperty("--n", words.length.toString());
  // Each word takes the next color, starting from a random one, so neighbours differ and each message looks fresh.
  const start = Math.floor(Math.random() * colors.length);
  words.forEach((word, index) =>
    message.append(colorfulWord(word, index, colors[(start + index) % colors.length]), " "),
  );
  place.slot.append(message);
  current = { message, taskId: place.taskId };
  growIn(message);
  // Once every word is in, its entrance is over for good: moving or re-showing the message must not play it again.
  const entered = OPEN_MS + (words.length - 1) * 70 + 500;

  celebrateInStyle(mood, false, confettiOrigin(place.slot), colors);

  timers = [
    window.setTimeout(() => message.classList.add("settled"), entered),
    window.setTimeout(() => message.classList.add("scatter"), HOLD_MS),
    // Once the words have fallen apart, only the message goes; confetti still in the air finishes falling.
    window.setTimeout(fadeAway, TOTAL_MS),
  ];
}
