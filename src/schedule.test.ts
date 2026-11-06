// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { googleCalendarLink, nextHalfHour, scheduleStart } from "./schedule";
import { completeTask, createTask, loadTasks, saveTasks } from "./tasks";

describe("scheduling a task", () => {
  it("fills in Google Calendar's new-event page with the task name and time", () => {
    const start = Date.UTC(2026, 10, 5, 15, 0);
    const link = new URL(googleCalendarLink("Chem lab report", { start, minutes: 90 }));

    expect(link.origin + link.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(link.searchParams.get("action")).toBe("TEMPLATE");
    expect(link.searchParams.get("text")).toBe("Chem lab report");
    expect(link.searchParams.get("dates")).toBe("20261105T150000Z/20261105T163000Z");
  });

  it("suggests the next half hour as the start time", () => {
    expect(nextHalfHour(new Date(2026, 10, 5, 14, 10).getTime())).toBe(new Date(2026, 10, 5, 14, 30).getTime());
    expect(nextHalfHour(new Date(2026, 10, 5, 14, 40).getTime())).toBe(new Date(2026, 10, 5, 15, 0).getTime());
    expect(nextHalfHour(new Date(2026, 10, 5, 23, 50).getTime())).toBe(new Date(2026, 10, 6, 0, 0).getTime());
  });

  it("reads the picked date and time as local time, and rejects blanks", () => {
    expect(scheduleStart("2026-11-05", "15:00")).toBe(new Date(2026, 10, 5, 15, 0).getTime());
    expect(scheduleStart("", "15:00")).toBeNull();
    expect(scheduleStart("2026-11-05", "")).toBeNull();
  });

  it("keeps the plan after a reload and clears it when the task is done", () => {
    const task = { ...createTask("Review notes"), schedule: { start: 1_000, minutes: 60 } };
    saveTasks([task]);
    expect(loadTasks()[0].schedule).toEqual({ start: 1_000, minutes: 60 });

    expect(completeTask(task, 2_000).schedule).toBeUndefined();
  });
});
