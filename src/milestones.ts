export const MILESTONE_MINUTES = 25;

/**
 * Milliseconds between milestones. While developing, `?milestone-seconds=10` in the address shortens it for
 * quick testing; the built (online) app always uses 25 minutes.
 */
export function milestoneInterval(search: string = window.location.search): number {
  const regular = MILESTONE_MINUTES * 60_000;
  if (!import.meta.env.DEV) return regular;
  const seconds = Number(new URLSearchParams(search).get("milestone-seconds"));
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : regular;
}

/** "25 minutes", "1 hour 15 minutes", "2 hours"; under a minute (only when testing), "10 seconds". */
export function formatFocusLength(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds} seconds`;
  const totalMinutes = Math.round(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  if (hours === 0) return plural(minutes, "minute");
  return minutes === 0 ? plural(hours, "hour") : `${plural(hours, "hour")} ${plural(minutes, "minute")}`;
}

/**
 * Remembers which milestone each task last reached, so each one is celebrated once. The first time a task is seen
 * (or after a refresh) its current milestone is recorded silently, so milestones passed while the app was closed
 * aren't replayed.
 */
export class MilestoneTracker {
  private readonly reached = new Map<string, number>();

  constructor(private readonly intervalMs: number) {}

  /** Returns the milestone just reached (1 for the first, 2 for the second…), or null if none. */
  check(taskId: string, elapsedMs: number): number | null {
    const milestone = Math.floor(elapsedMs / this.intervalMs);
    const previous = this.reached.get(taskId);
    this.reached.set(taskId, milestone);
    return previous !== undefined && milestone > previous ? milestone : null;
  }
}
