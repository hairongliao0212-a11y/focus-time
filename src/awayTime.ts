import { loadJson } from "./storage";
import { type Task, pauseTask } from "./tasks";

const LAST_SEEN_KEY = "focus-timer.last-seen";
const AWAY_PROMPT_MINUTES = 20;
/** How often the open app notes that it's still open. */
export const LAST_SEEN_INTERVAL_MS = 5_000;
/** A gap shorter than this since the app was last seen open is a refresh, not leaving. */
export const REFRESH_GRACE_MS = 15_000;

/**
 * How long the app must be in the background before asking whether to count the time. While developing,
 * `?away-minutes=0.1` shortens it for quick testing; the built (online) app always uses 20 minutes.
 */
export function awayPromptDelay(search: string = window.location.search): number {
  const regular = AWAY_PROMPT_MINUTES * 60_000;
  if (!import.meta.env.DEV) return regular;
  const minutes = Number(new URLSearchParams(search).get("away-minutes"));
  return Number.isFinite(minutes) && minutes > 0 ? minutes * 60_000 : regular;
}

/** True when the app was really closed (not just refreshed) while a task was running. */
export function shouldPauseOnReopen(lastSeen: number | null, now: number, tasks: Task[]): boolean {
  return lastSeen !== null && now - lastSeen > REFRESH_GRACE_MS && tasks.some((task) => task.runningSince !== null);
}

/** Pauses every running task as of the given moment, such as when the app was closed. */
export function pauseAt(tasks: Task[], time: number): Task[] {
  return tasks.map((task) => pauseTask(task, time));
}

/** Takes the time away off running tasks: their time stops counting at `awayStart` and carries on from `now`. */
export function removeAwayTime(tasks: Task[], awayStart: number, now: number): Task[] {
  return tasks.map((task) => (task.runningSince === null ? task : { ...pauseTask(task, awayStart), runningSince: now }));
}

/**
 * The last moment the app was known to be open. It's saved every few seconds rather than only on closing,
 * because phones often close background tabs without any warning.
 */
export function saveLastSeen(time: number, storage: Storage = localStorage): void {
  storage.setItem(LAST_SEEN_KEY, JSON.stringify(time));
}

export function loadLastSeen(storage: Storage = localStorage): number | null {
  const saved = loadJson(LAST_SEEN_KEY, storage);
  return typeof saved === "number" && Number.isFinite(saved) ? saved : null;
}
