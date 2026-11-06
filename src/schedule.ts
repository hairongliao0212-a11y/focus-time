/** When Hairong plans to work on a task: a start time (epoch ms) and how many minutes. */
export interface Schedule {
  start: number;
  minutes: number;
}

/** The lengths offered when scheduling, in minutes. */
export const SCHEDULE_LENGTHS = [30, 60, 90, 120, 180];

/** The first :00 or :30 after now (in local time), a tidy default start. */
export function nextHalfHour(now: number): number {
  const date = new Date(now);
  date.setSeconds(0, 0);
  date.setMinutes(date.getMinutes() < 30 ? 30 : 60);
  return date.getTime();
}

/** The start time from a date input ("2026-11-05") and a time input ("15:00"), in local time; null if either is blank. */
export function scheduleStart(date: string, time: string): number | null {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const start = new Date(year, month - 1, day, hours, minutes).getTime();
  return Number.isNaN(start) ? null : start;
}

/** Google's format for event times: UTC, with no dashes, colons or milliseconds, e.g. 20261105T150000Z. */
function googleTime(time: number): string {
  return new Date(time).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/**
 * Google Calendar's "new event" page with the task already filled in, so one Save there adds it to the calendar.
 * This needs no sign-in to the app and no Google keys; Google asks the person to sign in if they haven't.
 */
export function googleCalendarLink(taskName: string, { start, minutes }: Schedule): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: taskName,
    dates: `${googleTime(start)}/${googleTime(start + minutes * 60_000)}`,
    details: "Planned in Focus Time",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** How the plan reads on a task card, e.g. "Thu, Nov 5, 3:00 PM"; always in English, like the calendar. */
export function scheduleLabel(start: number): string {
  return new Date(start).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** The value for a date input, in local time. */
export function dateInputValue(time: number): string {
  const date = new Date(time);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The value for a time input, in local time. */
export function timeInputValue(time: number): string {
  const date = new Date(time);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
