import { loadList, saveList } from "./storage";
import type { Task } from "./tasks";

const STORAGE_KEY = "focus-timer.sessions";

/** One stretch of uninterrupted work on a task, kept even if the task is later deleted. */
export interface FocusSession {
  taskId: string;
  taskName: string;
  start: number;
  end: number;
}

/**
 * Compares the task list before and after a change and returns a session for every
 * timer that stopped, whether it was paused, finished, deleted, or replaced by another task.
 */
export function stoppedSessions(before: Task[], after: Task[], now: number): FocusSession[] {
  const afterById = new Map(after.map((task) => [task.id, task]));
  const sessions: FocusSession[] = [];
  for (const task of before) {
    if (task.runningSince === null) continue;
    if (afterById.get(task.id)?.runningSince === task.runningSince) continue;
    if (now > task.runningSince) {
      sessions.push({ taskId: task.id, taskName: task.name, start: task.runningSince, end: now });
    }
  }
  return sessions;
}

/** Sessions for timers that are still running, so the calendar includes work in progress. */
export function liveSessions(tasks: Task[], now: number): FocusSession[] {
  return tasks.flatMap((task) =>
    task.runningSince !== null && now > task.runningSince
      ? [{ taskId: task.id, taskName: task.name, start: task.runningSince, end: now }]
      : [],
  );
}

/** A local calendar date as "YYYY-MM-DD". */
export function dayKey(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface TaskTime {
  taskName: string;
  ms: number;
}

/** Day key → task id → time on that task that day. Sessions crossing midnight are split between days. */
export type DailyTotals = Map<string, Map<string, TaskTime>>;

export function dailyTotals(sessions: FocusSession[]): DailyTotals {
  const totals: DailyTotals = new Map();
  for (const session of sessions) {
    let start = session.start;
    while (start < session.end) {
      const day = new Date(start);
      const nextMidnight = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime();
      const end = Math.min(session.end, nextMidnight);
      const key = dayKey(day);
      const tasksThatDay = totals.get(key) ?? new Map<string, TaskTime>();
      const entry = tasksThatDay.get(session.taskId) ?? { taskName: session.taskName, ms: 0 };
      tasksThatDay.set(session.taskId, { taskName: session.taskName, ms: entry.ms + end - start });
      totals.set(key, tasksThatDay);
      start = end;
    }
  }
  return totals;
}

/** Total time on one day, for every task or only the chosen one. */
export function dayTotal(totals: DailyTotals, key: string, taskId: string | null): number {
  const tasksThatDay = totals.get(key);
  if (tasksThatDay === undefined) return 0;
  if (taskId !== null) return tasksThatDay.get(taskId)?.ms ?? 0;
  let sum = 0;
  for (const { ms } of tasksThatDay.values()) sum += ms;
  return sum;
}

export function saveSessions(sessions: FocusSession[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, sessions, storage);
}

export function loadSessions(storage: Storage = localStorage): FocusSession[] {
  return loadList<FocusSession>(STORAGE_KEY, storage);
}
