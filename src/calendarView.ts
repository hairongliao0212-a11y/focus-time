import { formatPreciseDuration, formatShortDuration, monthWeeks, shadeLevel } from "./calendar";
import { type DailyTotals, type FocusSession, dailyTotals, dayKey, dayTotal } from "./sessions";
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
/** Task id to show, or null for all tasks. */
let filterTaskId: string | null = null;
let getSessions: () => FocusSession[] = () => [];

function sumDays(totals: DailyTotals, days: Date[]): number {
  return days.reduce((sum, day) => sum + dayTotal(totals, dayKey(day), filterTaskId), 0);
}

/** Lists every task that has focus time, using the newest name in case it was renamed. */
function renderTaskFilter(sessions: FocusSession[]): void {
  const names = new Map<string, string>();
  for (const session of sessions) names.set(session.taskId, session.taskName);
  if (filterTaskId !== null && !names.has(filterTaskId)) filterTaskId = null;

  const options = [new Option("All tasks", "")];
  for (const [id, name] of names) options.push(new Option(name, id));
  taskFilter.replaceChildren(...options);
  taskFilter.value = filterTaskId ?? "";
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
    cell.className = `day shade-${shadeLevel(dayTotal(totals, key, filterTaskId))}`;
    cell.classList.toggle("outside-month", day.getMonth() !== viewMonth);
    cell.classList.toggle("selected", key === selectedDay);
    cell.classList.toggle("today", key === dayKey(new Date()));
    cell.textContent = day.getDate().toString();
    cell.setAttribute(
      "aria-label",
      `${day.toLocaleDateString(LOCALE, { month: "long", day: "numeric" })}: ${formatShortDuration(dayTotal(totals, key, filterTaskId))}`,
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
    .filter(([id]) => filterTaskId === null || id === filterTaskId)
    .sort(([, a], [, b]) => b.ms - a.ms);

  const heading = document.createElement("p");
  heading.className = "day-heading";
  heading.textContent = `${label} · ${formatShortDuration(dayTotal(totals, selectedDay, filterTaskId))}`;

  const rows = tasksThatDay.map(([, { taskName, ms }]) => {
    const row = document.createElement("div");
    row.className = "day-row";
    const name = document.createElement("span");
    name.textContent = taskName;
    const time = document.createElement("span");
    time.className = "day-row-time";
    time.textContent = formatDuration(ms);
    row.append(name, time);
    return row;
  });

  if (rows.length === 0) {
    const none = document.createElement("p");
    none.className = "day-none";
    none.textContent = "No focus time on this day.";
    rows.push(none);
  }

  dayDetails.replaceChildren(heading, ...rows);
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
  const totals = dailyTotals(sessions);
  const weeks = monthWeeks(viewYear, viewMonth);
  const daysInMonth = weeks.flat().filter((day) => day.getMonth() === viewMonth);

  monthLabel.textContent = new Date(viewYear, viewMonth, 1).toLocaleDateString(LOCALE, {
    month: "long",
    year: "numeric",
  });
  renderTaskFilter(sessions);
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

/** Sets up the calendar; `sessionsSource` returns every saved session plus any in progress. */
export function initCalendar(sessionsSource: () => FocusSession[]): void {
  getSessions = sessionsSource;
  previousMonthButton.addEventListener("click", () => changeMonth(-1));
  nextMonthButton.addEventListener("click", () => changeMonth(1));
  taskFilter.addEventListener("change", () => {
    filterTaskId = taskFilter.value === "" ? null : taskFilter.value;
    renderCalendar();
  });
}
