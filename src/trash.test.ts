// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { createTask, elapsedMs, startTask } from "./tasks";
import { daysLeft, deleteForever, loadTrash, moveToTrash, purgeExpired, restoreFromTrash, saveTrash } from "./trash";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

describe("recently deleted", () => {
  it("restores a deleted task in its old place with its time", () => {
    const [a, b, c] = [createTask("A"), { ...createTask("B"), accumulatedMs: 5 * MINUTE }, createTask("C")];
    const deleted = moveToTrash([a, b, c], [], b.id, 0);
    expect(deleted.tasks.map((task) => task.name)).toEqual(["A", "C"]);
    expect(deleted.trash).toHaveLength(1);

    const restored = restoreFromTrash(deleted.tasks, deleted.trash, b.id);
    expect(restored.tasks.map((task) => task.name)).toEqual(["A", "B", "C"]);
    expect(restored.tasks[1].accumulatedMs).toBe(5 * MINUTE);
    expect(restored.trash).toEqual([]);
  });

  it("pauses a running task when it is deleted, so days in the history don't count", () => {
    const task = createTask("Lab report");
    const running = startTask([task], task.id, 0);
    const { trash } = moveToTrash(running, [], task.id, 10 * MINUTE);

    const { tasks } = restoreFromTrash([], trash, task.id);
    expect(tasks[0].runningSince).toBeNull();
    expect(elapsedMs(tasks[0], 3 * DAY)).toBe(10 * MINUTE);
  });

  it("keeps a task for 14 days and removes it after", () => {
    const task = createTask("Old notes");
    const { trash } = moveToTrash([task], [], task.id, 0);
    expect(daysLeft(trash[0], 0)).toBe(14);
    expect(daysLeft(trash[0], 13 * DAY)).toBe(1);
    expect(purgeExpired(trash, 13 * DAY)).toHaveLength(1);
    expect(purgeExpired(trash, 15 * DAY)).toHaveLength(0);
  });

  it("can delete a task forever before 14 days are up", () => {
    const [a, b] = [createTask("A"), createTask("B")];
    let trash = moveToTrash([a, b], [], a.id, 0).trash;
    trash = moveToTrash([b], trash, b.id, 0).trash;
    expect(deleteForever(trash, a.id).map((entry) => entry.task.name)).toEqual(["B"]);
  });

  it("survives a page refresh", () => {
    const task = createTask("Essay");
    const { trash } = moveToTrash([task], [], task.id, 0);
    saveTrash(trash, localStorage);
    expect(loadTrash(localStorage)).toEqual(trash);
  });
});
