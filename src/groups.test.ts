// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { GROUP_COLOR_COUNT, type TaskGroup, createGroup, deleteGroup, loadGroups, saveGroups } from "./groups";
import { ALL_TIME, dailyTotals, dayKey, dayTotal, stoppedSessions, withCurrentGroups } from "./sessions";
import { createTask, pauseTask, startTask } from "./tasks";

const MINUTE = 60_000;
const at = (hour: number, minute = 0) => new Date(2026, 9, 27, hour, minute).getTime();
const day = dayKey(new Date(at(12)));

describe("task groups", () => {
  it("gives each new group a color no other group has, until every color is used", () => {
    const groups: TaskGroup[] = [];
    for (let i = 0; i < GROUP_COLOR_COUNT; i++) groups.push(createGroup(`Group ${i}`, groups));
    expect(new Set(groups.map((group) => group.color)).size).toBe(GROUP_COLOR_COUNT);
    expect(createGroup("  Chemistry  ", []).name).toBe("Chemistry");
  });

  it("keeps a deleted group's tasks, without a group", () => {
    const chem = createGroup("Chemistry", []);
    const report = createTask("Lab report", chem.id);
    const result = deleteGroup([chem], [report], chem.id);
    expect(result.groups).toEqual([]);
    expect(result.tasks).toHaveLength(1);
    expect(result.tasks[0].groupId).toBeUndefined();
  });

  it("survives a reload", () => {
    const groups = [createGroup("Chemistry", [])];
    saveGroups(groups, localStorage);
    expect(loadGroups(localStorage)).toEqual(groups);
  });
});

describe("time by group", () => {
  const chem = createGroup("Chemistry", []);
  const report = createTask("Lab report", chem.id);
  const review = createTask("Review", chem.id);
  const essay = createTask("Essay");
  const sessions = [
    { taskId: report.id, taskName: report.name, groupId: chem.id, start: at(9), end: at(9, 10) },
    { taskId: review.id, taskName: review.name, groupId: chem.id, start: at(10), end: at(10, 10) },
    { taskId: essay.id, taskName: essay.name, start: at(11), end: at(11, 30) },
  ];

  it("totals every task in the group, and still each task on its own", () => {
    const totals = dailyTotals(sessions);
    expect(dayTotal(totals, day, { kind: "group", id: chem.id })).toBe(20 * MINUTE);
    expect(dayTotal(totals, day, { kind: "task", id: report.id })).toBe(10 * MINUTE);
    expect(dayTotal(totals, day, ALL_TIME)).toBe(50 * MINUTE);
  });

  it("records the group when a timer stops", () => {
    const running = startTask([report], report.id, at(9));
    const [session] = stoppedSessions(running, [pauseTask(running[0], at(9, 10))], at(9, 10));
    expect(session.groupId).toBe(chem.id);
  });

  it("counts earlier time in a group once its task is moved there", () => {
    const essayInChem = { ...essay, groupId: chem.id };
    const totals = dailyTotals(withCurrentGroups(sessions, [report, review, essayInChem]));
    expect(dayTotal(totals, day, { kind: "group", id: chem.id })).toBe(50 * MINUTE);
  });

  it("keeps the recorded group for tasks that no longer exist", () => {
    const totals = dailyTotals(withCurrentGroups(sessions, []));
    expect(dayTotal(totals, day, { kind: "group", id: chem.id })).toBe(20 * MINUTE);
  });
});
