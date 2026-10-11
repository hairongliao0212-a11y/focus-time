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
  togglePlayPause,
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

describe("space bar play/pause", () => {
  it("pauses the running task, then resumes it", () => {
    const task = createTask("Lab report");
    let tasks = startTask([task], task.id, 0);
    tasks = togglePlayPause(tasks, 5 * MINUTE);
    expect(tasks[0].runningSince).toBeNull();
    expect(tasks[0].accumulatedMs).toBe(5 * MINUTE);

    tasks = togglePlayPause(tasks, 8 * MINUTE);
    expect(tasks[0].runningSince).toBe(8 * MINUTE);
  });

  it("resumes the most recently paused unfinished task", () => {
    let tasks = [createTask("A"), createTask("B"), createTask("C")];
    tasks = startTask(tasks, tasks[0].id, 0);
    tasks = startTask(tasks, tasks[1].id, 1 * MINUTE);
    tasks = startTask(tasks, tasks[2].id, 2 * MINUTE);
    tasks = [tasks[0], tasks[1], completeTask(tasks[2], 3 * MINUTE)];

    tasks = togglePlayPause(tasks, 4 * MINUTE);
    expect(tasks.map((task) => task.runningSince !== null)).toEqual([false, true, false]);
  });

  it("does nothing when no task has been paused yet", () => {
    const tasks = [createTask("New")];
    expect(togglePlayPause(tasks, 0)).toEqual(tasks);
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
