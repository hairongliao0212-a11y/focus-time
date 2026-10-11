// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  completeTask,
  createTask,
  deleteTask,
  elapsedMs,
  formatDuration,
  loadTasks,
  pauseTask,
  restoreTask,
  saveTasks,
  startTask,
} from "./tasks";

const MINUTE = 60_000;

describe("task timer", () => {
  it("keeps counting while the app is closed, then banks time on pause", () => {
    const task = createTask("Chem lab report");
    const tasks = startTask([task], task.id, 0);
    expect(elapsedMs(tasks[0], 10 * MINUTE)).toBe(10 * MINUTE);

    const paused = pauseTask(tasks[0], 10 * MINUTE);
    expect(paused.runningSince).toBeNull();
    expect(elapsedMs(paused, 99 * MINUTE)).toBe(10 * MINUTE);
  });

  it("adds a resumed session onto the earlier total", () => {
    let tasks = [createTask("Review notes")];
    tasks = startTask(tasks, tasks[0].id, 0);
    tasks = [pauseTask(tasks[0], 5 * MINUTE)];
    tasks = startTask(tasks, tasks[0].id, 20 * MINUTE);
    expect(elapsedMs(tasks[0], 23 * MINUTE)).toBe(8 * MINUTE);
  });

  it("pauses other tasks when a new one starts", () => {
    let tasks = [createTask("A"), createTask("B")];
    tasks = startTask(tasks, tasks[0].id, 0);
    tasks = startTask(tasks, tasks[1].id, 4 * MINUTE);
    expect(tasks[0].runningSince).toBeNull();
    expect(tasks[0].accumulatedMs).toBe(4 * MINUTE);
    expect(tasks[1].runningSince).toBe(4 * MINUTE);
  });

  it("stops the timer when a task is completed", () => {
    let tasks = [createTask("Essay")];
    tasks = startTask(tasks, tasks[0].id, 0);
    const done = completeTask(tasks[0], 7 * MINUTE);
    expect(done.completed).toBe(true);
    expect(elapsedMs(done, 60 * MINUTE)).toBe(7 * MINUTE);
  });
});

describe("deleting", () => {
  it("removes the task, and Undo puts it back in the same place with its time", () => {
    const [a, b, c] = [createTask("A"), { ...createTask("B"), accumulatedMs: 5 * MINUTE }, createTask("C")];
    const { tasks, deleted } = deleteTask([a, b, c], b.id);
    expect(tasks.map((task) => task.name)).toEqual(["A", "C"]);

    const restored = restoreTask(tasks, deleted!, 0);
    expect(restored.map((task) => task.name)).toEqual(["A", "B", "C"]);
    expect(restored[1].accumulatedMs).toBe(5 * MINUTE);
  });

  it("keeps only one timer running when a running task is restored", () => {
    let tasks = [createTask("Old"), createTask("New")];
    tasks = startTask(tasks, tasks[0].id, 0);
    const { tasks: remaining, deleted } = deleteTask(tasks, tasks[0].id);
    const started = startTask(remaining, remaining[0].id, 1 * MINUTE);

    const restored = restoreTask(started, deleted!, 2 * MINUTE);
    expect(restored[0].runningSince).toBe(0);
    expect(restored[1].runningSince).toBeNull();
    expect(restored[1].accumulatedMs).toBe(1 * MINUTE);
  });
});

describe("saving", () => {
  it("survives a page refresh", () => {
    const task = createTask("Lab report");
    const tasks = startTask([task], task.id, 0);
    saveTasks(tasks, localStorage);
    expect(loadTasks(localStorage)).toEqual(tasks);
  });

  it("starts empty when saved data is corrupted", () => {
    localStorage.setItem("focus-timer.tasks", "{not json");
    expect(loadTasks(localStorage)).toEqual([]);
  });
});

describe("formatDuration", () => {
  it("shows minutes and seconds, adding hours when needed", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65_000)).toBe("1:05");
    expect(formatDuration(3_725_000)).toBe("1:02:05");
  });
});
