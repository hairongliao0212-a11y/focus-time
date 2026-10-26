// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  REFRESH_GRACE_MS,
  loadLastSeen,
  pauseAt,
  removeAwayTime,
  saveLastSeen,
  shouldPauseOnReopen,
} from "./awayTime";
import { stoppedSessions } from "./sessions";
import { createTask, elapsedMs, startTask } from "./tasks";

const MINUTE = 60_000;

function runningTask() {
  const task = createTask("Chem lab report");
  return startTask([task], task.id, 0);
}

describe("closing the app", () => {
  it("pauses a running task at the moment the app was closed", () => {
    const paused = pauseAt(runningTask(), 30 * MINUTE);
    expect(paused[0].runningSince).toBeNull();
    expect(elapsedMs(paused[0], 90 * MINUTE)).toBe(30 * MINUTE);
  });

  it("treats a quick close-and-reopen as a refresh and keeps the timer running", () => {
    const tasks = runningTask();
    expect(shouldPauseOnReopen(10 * MINUTE, 10 * MINUTE + REFRESH_GRACE_MS - 1, tasks)).toBe(false);
    expect(shouldPauseOnReopen(10 * MINUTE, 10 * MINUTE + REFRESH_GRACE_MS + 1, tasks)).toBe(true);
    expect(shouldPauseOnReopen(null, 99 * MINUTE, tasks)).toBe(false);
  });

  it("does nothing when no task was running", () => {
    expect(shouldPauseOnReopen(0, 60 * MINUTE, [createTask("Idle")])).toBe(false);
  });

  it("remembers when the app was last seen open, ignoring damaged data", () => {
    saveLastSeen(1234, localStorage);
    expect(loadLastSeen(localStorage)).toBe(1234);
    localStorage.setItem("focus-timer.last-seen", '"yesterday"');
    expect(loadLastSeen(localStorage)).toBeNull();
  });
});

describe("coming back from another app", () => {
  it("removes the time away from the task and keeps it running", () => {
    const tasks = runningTask();
    const removed = removeAwayTime(tasks, 10 * MINUTE, 52 * MINUTE);
    expect(removed[0].runningSince).toBe(52 * MINUTE);
    expect(elapsedMs(removed[0], 60 * MINUTE)).toBe(18 * MINUTE);
  });

  it("records only the time before leaving in the calendar", () => {
    const tasks = runningTask();
    const removed = removeAwayTime(tasks, 10 * MINUTE, 52 * MINUTE);
    const [session] = stoppedSessions(tasks, removed, 10 * MINUTE);
    expect([session.start, session.end]).toEqual([0, 10 * MINUTE]);
  });
});
