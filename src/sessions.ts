import { loadList, saveList } from "./storage";
import type { Task } from "./tasks";

const STORAGE_KEY = "focus-timer.sessions";

/** One stretch of uninterrupted work on a task, kept even if the task is later deleted. */
export interface FocusSession {
  taskId: string;
  taskName: string;
  /** The task's group when the session was recorded, used once the task itself is gone for good. */
  groupId?: string;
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
      sessions.push({ taskId: task.id, taskName: task.name, groupId: task.groupId, start: task.runningSince, end: now });
    }
  }
  return sessions;
}

/** Sessions for timers that are still running, so the calendar includes work in progress. */
export function liveSessions(tasks: Task[], now: number): FocusSession[] {
  return tasks.flatMap((task) =>
    task.runningSince !== null && now > task.runningSince
      ? [{ taskId: task.id, taskName: task.name, groupId: task.groupId, start: task.runningSince, end: now }]
      : [],
  );
}

/**
 * Gives each session its task's current group, so moving a task into a group also moves its earlier time.
 * Sessions whose task no longer exists keep the group they were recorded with.
 */
export function withCurrentGroups(sessions: FocusSession[], knownTasks: Task[]): FocusSession[] {
  const byId = new Map(knownTasks.map((task) => [task.id, task]));
  return sessions.map((session) => {
    const task = byId.get(session.taskId);
    return task === undefined ? session : { ...session, groupId: task.groupId };
  });
}

/** A local calendar date as "YYYY-MM-DD". */
export function dayKey(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface TaskTime {
  taskName: string;
  groupId?: string;
  ms: number;
}

/** Which time to count: everything, one task, or every task in one group. */
export type TimeFilter = { kind: "all" } | { kind: "task"; id: string } | { kind: "group"; id: string };

export const ALL_TIME: TimeFilter = { kind: "all" };

export function matchesFilter(filter: TimeFilter, taskId: string, time: TaskTime): boolean {
  if (filter.kind === "task") return taskId === filter.id;
  if (filter.kind === "group") return time.groupId === filter.id;
  return true;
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
      const earlierMs = tasksThatDay.get(session.taskId)?.ms ?? 0;
      tasksThatDay.set(session.taskId, {
        taskName: session.taskName,
        groupId: session.groupId,
        ms: earlierMs + end - start,
      });
      totals.set(key, tasksThatDay);
      start = end;
    }
  }
  return totals;
}

/** Total time on one day that matches the filter. */
export function dayTotal(totals: DailyTotals, key: string, filter: TimeFilter): number {
  let sum = 0;
  for (const [taskId, time] of totals.get(key) ?? []) {
    if (matchesFilter(filter, taskId, time)) sum += time.ms;
  }
  return sum;
}

export function saveSessions(sessions: FocusSession[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, sessions, storage);
}

export function loadSessions(storage: Storage = localStorage): FocusSession[] {
  return loadList<FocusSession>(STORAGE_KEY, storage);
}
