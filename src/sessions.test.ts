// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { formatPreciseDuration, formatShortDuration, monthWeeks } from "./calendar";
import { ALL_TIME, dailyTotals, dayKey, dayTotal, liveSessions, loadSessions, saveSessions, stoppedSessions } from "./sessions";
import { completeTask, createTask, pauseTask, startTask, togglePlayPause } from "./tasks";
import { moveToTrash } from "./trash";

const MINUTE = 60_000;
const at = (hour: number, minute = 0, date = 8) => new Date(2026, 9, date, hour, minute).getTime();

describe("recording focus sessions", () => {
  it("records a session when a timer is paused, finished, or deleted", () => {
    const task = createTask("Chem lab report");
    const running = startTask([task], task.id, at(9));

    const paused = stoppedSessions(running, [pauseTask(running[0], at(10))], at(10));
    expect(paused).toEqual([{ taskId: task.id, taskName: "Chem lab report", start: at(9), end: at(10) }]);

    expect(stoppedSessions(running, [completeTask(running[0], at(10))], at(10))).toHaveLength(1);
    expect(stoppedSessions(running, moveToTrash(running, [], task.id, at(10)).tasks, at(10))).toHaveLength(1);
  });

  it("records the old task's session when another task is started", () => {
    const [a, b] = [createTask("A"), createTask("B")];
    const before = startTask([a, b], a.id, at(9));
    const after = startTask(before, b.id, at(9, 30));
    expect(stoppedSessions(before, after, at(9, 30)).map((session) => session.taskName)).toEqual(["A"]);
  });

  it("records nothing when no timer stops", () => {
    const task = createTask("A");
    const running = startTask([task], task.id, at(9));
    expect(stoppedSessions(running, running, at(10))).toEqual([]);
    expect(stoppedSessions([task], togglePlayPause([task], at(10)), at(10))).toEqual([]);
  });

  it("includes the session in progress", () => {
    const task = createTask("A");
    const running = startTask([task], task.id, at(9));
    const [session] = liveSessions(running, at(9, 45));
    expect(session.end - session.start).toBe(45 * MINUTE);
  });
});

describe("daily totals", () => {
  it("shows each task's time separately on the same day", () => {
    const totals = dailyTotals([
      { taskId: "chem", taskName: "Chem lab report", start: at(9), end: at(10, 20) },
      { taskId: "physics", taskName: "Physics review", start: at(13), end: at(13, 45) },
      { taskId: "chem", taskName: "Chem lab report", start: at(20), end: at(20, 10) },
    ]);
    const day = dayKey(new Date(at(9)));
    expect(dayTotal(totals, day, { kind: "task", id: "chem" })).toBe(90 * MINUTE);
    expect(dayTotal(totals, day, { kind: "task", id: "physics" })).toBe(45 * MINUTE);
    expect(dayTotal(totals, day, ALL_TIME)).toBe(135 * MINUTE);
  });

  it("splits a session that runs past midnight between the two days", () => {
    const totals = dailyTotals([{ taskId: "a", taskName: "A", start: at(23, 30), end: at(0, 45, 9) }]);
    expect(dayTotal(totals, dayKey(new Date(at(12))), ALL_TIME)).toBe(30 * MINUTE);
    expect(dayTotal(totals, dayKey(new Date(at(12, 0, 9))), ALL_TIME)).toBe(45 * MINUTE);
  });

  it("survives a page refresh", () => {
    const sessions = [{ taskId: "a", taskName: "A", start: at(9), end: at(10) }];
    saveSessions(sessions, localStorage);
    expect(loadSessions(localStorage)).toEqual(sessions);
  });
});

describe("calendar layout", () => {
  it("lays out October 2026 in Monday-first weeks", () => {
    const weeks = monthWeeks(2026, 9);
    expect(weeks).toHaveLength(5);
    expect(dayKey(weeks[0][0])).toBe("2026-09-28");
    expect(dayKey(weeks[0][3])).toBe("2026-10-01");
    expect(dayKey(weeks[4][6])).toBe("2026-11-01");
  });

  it("formats short totals", () => {
    expect(formatShortDuration(45 * MINUTE)).toBe("45m");
    expect(formatShortDuration(125 * MINUTE)).toBe("2h 05m");
  });

  it("shows week and month totals to a tenth of a minute, never rounding up", () => {
    expect(formatPreciseDuration(0)).toBe("0m");
    expect(formatPreciseDuration(40_000)).toBe("0.6m");
    expect(formatPreciseDuration(45.3 * MINUTE)).toBe("45.3m");
    expect(formatPreciseDuration(125.5 * MINUTE)).toBe("2h 05.5m");
    expect(formatPreciseDuration(59.97 * MINUTE)).toBe("59.9m");
  });
});
