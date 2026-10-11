// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  completeTask,
  createTask,
  elapsedMs,
  formatDuration,
  loadTasks,
  pauseTask,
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
