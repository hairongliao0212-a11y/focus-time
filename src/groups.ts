import { loadList, saveList } from "./storage";
import type { Task } from "./tasks";

/** Each theme defines this many group colors, as --group-0 to --group-5, so groups recolor with the theme. */
export const GROUP_COLOR_COUNT = 6;

/** A kind of work, such as "Chemistry", whose tasks share a color and a calendar total. */
export interface TaskGroup {
  id: string;
  name: string;
  /** Which of the theme's group colors it uses, from 0 to GROUP_COLOR_COUNT - 1. */
  color: number;
}

const STORAGE_KEY = "focus-timer.groups";

/** New groups take the first color no other group uses, so groups look different from each other. */
export function createGroup(name: string, groups: TaskGroup[]): TaskGroup {
  const used = new Set(groups.map((group) => group.color));
  let color = 0;
  while (color < GROUP_COLOR_COUNT && used.has(color)) color++;
  if (color === GROUP_COLOR_COUNT) color = groups.length % GROUP_COLOR_COUNT;
  return { id: crypto.randomUUID(), name: name.trim(), color };
}

/** Removes a group; its tasks are kept, just without a group. */
export function deleteGroup(groups: TaskGroup[], tasks: Task[], id: string): { groups: TaskGroup[]; tasks: Task[] } {
  return {
    groups: groups.filter((group) => group.id !== id),
    tasks: tasks.map((task) => (task.groupId === id ? { ...task, groupId: undefined } : task)),
  };
}

/** The CSS color for one of the theme's group colors. */
export function groupColor(color: number): string {
  return `var(--group-${color})`;
}

export function saveGroups(groups: TaskGroup[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, groups, storage);
}

export function loadGroups(storage: Storage = localStorage): TaskGroup[] {
  return loadList<TaskGroup>(STORAGE_KEY, storage);
}
