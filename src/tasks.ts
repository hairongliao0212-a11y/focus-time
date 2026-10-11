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

export interface DeletedTask {
  task: Task;
  /** Position in the list before deletion, so Undo can put it back in place. */
  index: number;
}

export function deleteTask(tasks: Task[], id: string): { tasks: Task[]; deleted: DeletedTask | null } {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return { tasks, deleted: null };
  return { tasks: tasks.filter((task) => task.id !== id), deleted: { task: tasks[index], index } };
}

/** Puts a deleted task back. A restored running task pauses any other running task. */
export function restoreTask(tasks: Task[], deleted: DeletedTask, now: number): Task[] {
  const others = deleted.task.runningSince === null ? tasks : tasks.map((task) => pauseTask(task, now));
  const index = Math.min(deleted.index, others.length);
  return [...others.slice(0, index), deleted.task, ...others.slice(index)];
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
