import type { Schedule } from "./schedule";
import { loadList, saveList } from "./storage";

export interface Task {
  id: string;
  name: string;
  /** Time banked from earlier work sessions, in milliseconds. */
  accumulatedMs: number;
  /** When the timer was last started (epoch ms), or null if paused. */
  runningSince: number | null;
  /** When the timer was last paused (epoch ms); missing if it has never been paused. */
  lastPausedAt?: number;
  completed: boolean;
  /** The group this task belongs to; missing if it has none. */
  groupId?: string;
  /** When it's planned for; missing if it isn't scheduled. */
  schedule?: Schedule;
}

const STORAGE_KEY = "focus-timer.tasks";

export function createTask(name: string, groupId?: string): Task {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    accumulatedMs: 0,
    runningSince: null,
    completed: false,
    groupId,
  };
}

/** Total time spent on a task, including the session in progress. */
export function elapsedMs(task: Task, now: number): number {
  const current = task.runningSince === null ? 0 : now - task.runningSince;
  return task.accumulatedMs + current;
}

export function pauseTask(task: Task, now: number): Task {
  if (task.runningSince === null) return task;
  return { ...task, accumulatedMs: elapsedMs(task, now), runningSince: null, lastPausedAt: now };
}

/** Starts one task's timer and pauses every other task, so only one runs at a time. */
export function startTask(tasks: Task[], id: string, now: number): Task[] {
  return tasks.map((task) => {
    if (task.id !== id) return pauseTask(task, now);
    if (task.runningSince !== null) return task;
    return { ...task, runningSince: now, completed: false };
  });
}

/**
 * Works like a music player's play/pause: pauses the running task, or if none is
 * running, resumes the unfinished task that was paused most recently.
 */
export function togglePlayPause(tasks: Task[], now: number): Task[] {
  if (tasks.some((task) => task.runningSince !== null)) {
    return tasks.map((task) => pauseTask(task, now));
  }
  let lastPaused: Task | null = null;
  for (const task of tasks) {
    if (task.completed || task.lastPausedAt === undefined) continue;
    if (lastPaused === null || task.lastPausedAt > (lastPaused.lastPausedAt ?? 0)) lastPaused = task;
  }
  return lastPaused === null ? tasks : startTask(tasks, lastPaused.id, now);
}

export function completeTask(task: Task, now: number): Task {
  return { ...pauseTask(task, now), completed: true, schedule: undefined };
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

export function saveTasks(tasks: Task[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, tasks, storage);
}

export function loadTasks(storage: Storage = localStorage): Task[] {
  return loadList<Task>(STORAGE_KEY, storage);
}
