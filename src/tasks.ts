export interface Task {
  id: string;
  name: string;
  /** Time banked from earlier work sessions, in milliseconds. */
  accumulatedMs: number;
  /** When the timer was last started (epoch ms), or null if paused. */
  runningSince: number | null;
  completed: boolean;
}

const STORAGE_KEY = "focus-timer.tasks";

export function createTask(name: string): Task {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    accumulatedMs: 0,
    runningSince: null,
    completed: false,
  };
}

/** Total time spent on a task, including the session in progress. */
export function elapsedMs(task: Task, now: number): number {
  const current = task.runningSince === null ? 0 : now - task.runningSince;
  return task.accumulatedMs + current;
}

export function pauseTask(task: Task, now: number): Task {
  if (task.runningSince === null) return task;
  return { ...task, accumulatedMs: elapsedMs(task, now), runningSince: null };
}

/** Starts one task's timer and pauses every other task, so only one runs at a time. */
export function startTask(tasks: Task[], id: string, now: number): Task[] {
  return tasks.map((task) => {
    if (task.id !== id) return pauseTask(task, now);
    if (task.runningSince !== null) return task;
    return { ...task, runningSince: now, completed: false };
  });
}

export function completeTask(task: Task, now: number): Task {
  return { ...pauseTask(task, now), completed: true };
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
  storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function loadTasks(storage: Storage = localStorage): Task[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}
