import { formatPreciseDuration, formatShortDuration, monthWeeks, shadeLevel } from "./calendar";
import { type TaskGroup, groupColor } from "./groups";
import {
  ALL_TIME,
  type DailyTotals,
  type FocusSession,
  type TaskTime,
  type TimeFilter,
  dailyTotals,
  dayKey,
  dayTotal,
  matchesFilter,
} from "./sessions";
import { formatDuration } from "./tasks";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Dates match the app's English text, whatever language the browser is set to. */
const LOCALE = "en-US";

const monthLabel = document.querySelector<HTMLHeadingElement>("#month-label")!;
const previousMonthButton = document.querySelector<HTMLButtonElement>("#previous-month")!;
const nextMonthButton = document.querySelector<HTMLButtonElement>("#next-month")!;
const taskFilter = document.querySelector<HTMLSelectElement>("#task-filter")!;
const monthTotal = document.querySelector<HTMLParagraphElement>("#month-total")!;
const calendarEmpty = document.querySelector<HTMLParagraphElement>("#calendar-empty")!;
const grid = document.querySelector<HTMLDivElement>("#calendar-grid")!;
const dayDetails = document.querySelector<HTMLDivElement>("#day-details")!;
const weekStats = document.querySelector<HTMLUListElement>("#week-stats")!;

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedDay = dayKey(today);
let filter: TimeFilter = ALL_TIME;
let getSessions: () => FocusSession[] = () => [];
let getGroups: () => TaskGroup[] = () => [];
/** The groups as of this render, by id, so deleted groups count as no group. */
let groupsById = new Map<string, TaskGroup>();

/** Days with less than a minute on a group don't get its dot, matching how days under a minute aren't shaded. */
const DOT_MINIMUM_MS = 60_000;
/** A day cell has room for this many group dots. */
const MAX_DOTS = 4;

function sumDays(totals: DailyTotals, days: Date[]): number {
  return days.reduce((sum, day) => sum + dayTotal(totals, dayKey(day), filter), 0);
}

function filterValue(chosen: TimeFilter): string {
  return chosen.kind === "all" ? "" : `${chosen.kind}:${chosen.id}`;
}

function parseFilter(value: string): TimeFilter {
  const [kind, id] = value.split(/:(.*)/);
  if ((kind === "task" || kind === "group") && id) return { kind, id };
  return ALL_TIME;
}

function optionGroup(label: string, options: HTMLOptionElement[]): HTMLOptGroupElement {
  const group = document.createElement("optgroup");
  group.label = label;
  group.append(...options);
  return group;
}

/** Lists every group, then every task that has focus time, using the newest name in case it was renamed. */
function renderTaskFilter(sessions: FocusSession[], groups: TaskGroup[]): void {
  const names = new Map<string, string>();
  for (const session of sessions) names.set(session.taskId, session.taskName);
  if (filter.kind === "task" && !names.has(filter.id)) filter = ALL_TIME;
  if (filter.kind === "group" && !groupsById.has(filter.id)) filter = ALL_TIME;

  const taskOptions = [...names].map(([id, name]) => new Option(name, `task:${id}`));
  const choices: HTMLElement[] = [new Option("All tasks", "")];
  if (groups.length > 0) {
    choices.push(optionGroup("Groups", groups.map((group) => new Option(group.name, `group:${group.id}`))));
    if (taskOptions.length > 0) choices.push(optionGroup("Tasks", taskOptions));
  } else {
    choices.push(...taskOptions);
  }
  taskFilter.replaceChildren(...choices);
  taskFilter.value = filterValue(filter);
}

function groupOf(time: TaskTime): TaskGroup | undefined {
  return time.groupId === undefined ? undefined : groupsById.get(time.groupId);
}

function colorDot(group: TaskGroup): HTMLSpanElement {
  const dot = document.createElement("span");
  dot.className = "group-dot";
  dot.style.setProperty("--group-color", groupColor(group.color));
  return dot;
}

/** One dot per group worked on that day, in the order the groups were made. */
function dayDots(totals: DailyTotals, key: string): HTMLSpanElement {
  const dots = document.createElement("span");
  dots.className = "day-dots";
  const msByGroup = new Map<string, number>();
  for (const time of totals.get(key)?.values() ?? []) {
    const group = groupOf(time);
    if (group !== undefined) msByGroup.set(group.id, (msByGroup.get(group.id) ?? 0) + time.ms);
  }
  const worked = [...groupsById.values()].filter((group) => (msByGroup.get(group.id) ?? 0) >= DOT_MINIMUM_MS);
  dots.append(...worked.slice(0, MAX_DOTS).map(colorDot));
  return dots;
}

function renderGrid(totals: DailyTotals, weeks: Date[][]): void {
  const headers = WEEKDAYS.map((weekday) => {
    const header = document.createElement("span");
    header.className = "weekday";
    header.textContent = weekday;
    return header;
  });

  const cells = weeks.flat().map((day) => {
    const key = dayKey(day);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = `day shade-${shadeLevel(dayTotal(totals, key, filter))}`;
    cell.classList.toggle("outside-month", day.getMonth() !== viewMonth);
    cell.classList.toggle("selected", key === selectedDay);
    cell.classList.toggle("today", key === dayKey(new Date()));
    const date = document.createElement("span");
    date.textContent = day.getDate().toString();
    cell.append(date);
    // Showing one group shades its days in the group's color; showing everything marks each day's groups with dots.
    const shownGroup = filter.kind === "group" ? groupsById.get(filter.id) : undefined;
    if (shownGroup !== undefined) cell.style.setProperty("--shade", groupColor(shownGroup.color));
    if (filter.kind === "all") cell.append(dayDots(totals, key));
    cell.setAttribute(
      "aria-label",
      `${day.toLocaleDateString(LOCALE, { month: "long", day: "numeric" })}: ${formatShortDuration(dayTotal(totals, key, filter))}`,
    );
    cell.addEventListener("click", () => {
      selectedDay = key;
      renderCalendar();
    });
    return cell;
  });

  grid.replaceChildren(...headers, ...cells);
}

function renderDayDetails(totals: DailyTotals): void {
  const [year, month, date] = selectedDay.split("-").map(Number);
  const label = new Date(year, month - 1, date).toLocaleDateString(LOCALE, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const tasksThatDay = [...(totals.get(selectedDay)?.entries() ?? [])]
    .filter(([id, time]) => matchesFilter(filter, id, time))
    .sort(([, a], [, b]) => b.ms - a.ms);

  const heading = document.createElement("p");
  heading.className = "day-heading";
  heading.textContent = `${label} · ${formatShortDuration(dayTotal(totals, selectedDay, filter))}`;

  const times = tasksThatDay.map(([, time]) => time);
  const hasGroups = filter.kind === "all" && times.some((time) => groupOf(time) !== undefined);
  const rows = hasGroups ? groupedRows(times) : times.map((time) => dayRow(time.taskName, time.ms, groupOf(time)));

  if (rows.length === 0) {
    const none = document.createElement("p");
    none.className = "day-none";
    none.textContent = "No focus time on this day.";
    rows.push(none);
  }

  dayDetails.replaceChildren(heading, ...rows);
}

function dayRow(label: string, ms: number, group?: TaskGroup, className = ""): HTMLDivElement {
  const row = document.createElement("div");
  row.className = `day-row ${className}`.trim();
  const name = document.createElement("span");
  name.className = "day-row-name";
  if (group !== undefined) name.append(colorDot(group));
  name.append(label);
  const time = document.createElement("span");
  time.className = "day-row-time";
  time.textContent = formatDuration(ms);
  row.append(name, time);
  return row;
}

/** Each group's total with its tasks listed under it, then tasks with no group. */
function groupedRows(times: TaskTime[]): HTMLDivElement[] {
  const rows: HTMLDivElement[] = [];
  for (const group of groupsById.values()) {
    const inGroup = times.filter((time) => groupOf(time) === group);
    if (inGroup.length === 0) continue;
    const groupMs = inGroup.reduce((sum, time) => sum + time.ms, 0);
    rows.push(dayRow(group.name, groupMs, group, "day-group"));
    rows.push(...inGroup.map((time) => dayRow(time.taskName, time.ms, undefined, "in-group")));
  }
  const ungrouped = times.filter((time) => groupOf(time) === undefined);
  if (ungrouped.length > 0) {
    rows.push(dayRow("No group", ungrouped.reduce((sum, time) => sum + time.ms, 0), undefined, "day-group"));
    rows.push(...ungrouped.map((time) => dayRow(time.taskName, time.ms, undefined, "in-group")));
  }
  return rows;
}

function renderWeekStats(totals: DailyTotals, weeks: Date[][]): void {
  const todayKey = dayKey(new Date());
  const shortDate = (day: Date) => day.toLocaleDateString(LOCALE, { month: "short", day: "numeric" });
  weekStats.replaceChildren(
    ...weeks.map((week) => {
      const item = document.createElement("li");
      item.classList.toggle("current-week", week.some((day) => dayKey(day) === todayKey));
      const range = document.createElement("span");
      range.textContent = `${shortDate(week[0])} – ${shortDate(week[6])}`;
      const total = document.createElement("span");
      total.className = "week-total";
      total.textContent = formatPreciseDuration(sumDays(totals, week));
      item.append(range, total);
      return item;
    }),
  );
}

export function renderCalendar(): void {
  const sessions = getSessions();
  const groups = getGroups();
  groupsById = new Map(groups.map((group) => [group.id, group]));
  const totals = dailyTotals(sessions);
  const weeks = monthWeeks(viewYear, viewMonth);
  const daysInMonth = weeks.flat().filter((day) => day.getMonth() === viewMonth);

  monthLabel.textContent = new Date(viewYear, viewMonth, 1).toLocaleDateString(LOCALE, {
    month: "long",
    year: "numeric",
  });
  renderTaskFilter(sessions, groups);
  calendarEmpty.hidden = sessions.length > 0;
  monthTotal.textContent = `This month: ${formatPreciseDuration(sumDays(totals, daysInMonth))}`;
  renderGrid(totals, weeks);
  renderDayDetails(totals);
  renderWeekStats(totals, weeks);
}

function changeMonth(step: number): void {
  const first = new Date(viewYear, viewMonth + step, 1);
  viewYear = first.getFullYear();
  viewMonth = first.getMonth();
  renderCalendar();
}

/**
 * Sets up the calendar; `sessionsSource` returns every saved session plus any in progress, each with its
 * task's current group, and `groupsSource` returns the groups.
 */
export function initCalendar(sessionsSource: () => FocusSession[], groupsSource: () => TaskGroup[]): void {
  getSessions = sessionsSource;
  getGroups = groupsSource;
  previousMonthButton.addEventListener("click", () => changeMonth(-1));
  nextMonthButton.addEventListener("click", () => changeMonth(1));
  taskFilter.addEventListener("change", () => {
    filter = parseFilter(taskFilter.value);
    renderCalendar();
  });
}
