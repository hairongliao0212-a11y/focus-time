import { loadList, saveList } from "./storage";
import { type Task, pauseTask } from "./tasks";

export const RETENTION_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = "focus-timer.deleted";

export interface DeletedEntry {
  task: Task;
  /** Position in the task list before deletion, so Restore can put it back in place. */
  index: number;
  deletedAt: number;
}

/** Moves a task into the deleted history, pausing its timer so days in the history don't count as work. */
export function moveToTrash(
  tasks: Task[],
  trash: DeletedEntry[],
  id: string,
  now: number,
): { tasks: Task[]; trash: DeletedEntry[] } {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return { tasks, trash };
  const entry = { task: pauseTask(tasks[index], now), index, deletedAt: now };
  return { tasks: tasks.filter((task) => task.id !== id), trash: [entry, ...trash] };
}

export function restoreFromTrash(
  tasks: Task[],
  trash: DeletedEntry[],
  id: string,
): { tasks: Task[]; trash: DeletedEntry[] } {
  const entry = trash.find((item) => item.task.id === id);
  if (entry === undefined) return { tasks, trash };
  const index = Math.min(entry.index, tasks.length);
  return {
    tasks: [...tasks.slice(0, index), entry.task, ...tasks.slice(index)],
    trash: trash.filter((item) => item !== entry),
  };
}

export function deleteForever(trash: DeletedEntry[], id: string): DeletedEntry[] {
  return trash.filter((item) => item.task.id !== id);
}

/** Days until an entry is removed for good, counting a partial day as a whole one. */
export function daysLeft(entry: DeletedEntry, now: number): number {
  return Math.max(0, Math.ceil((entry.deletedAt + RETENTION_DAYS * DAY_MS - now) / DAY_MS));
}

export function purgeExpired(trash: DeletedEntry[], now: number): DeletedEntry[] {
  return trash.filter((entry) => daysLeft(entry, now) > 0);
}

export function saveTrash(trash: DeletedEntry[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, trash, storage);
}

export function loadTrash(storage: Storage = localStorage): DeletedEntry[] {
  return loadList<DeletedEntry>(STORAGE_KEY, storage);
}
