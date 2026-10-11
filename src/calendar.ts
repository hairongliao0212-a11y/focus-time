/** The weeks shown for a month, Monday first; days outside the month fill the first and last week. */
export function monthWeeks(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const daysSinceMonday = (first.getDay() + 6) % 7;
  const weeks: Date[][] = [];
  let day = new Date(year, month, 1 - daysSinceMonday);
  while (weeks.length === 0 || day.getMonth() === month) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** Short total such as "2h 05m" or "45m". */
export function formatShortDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes.toString().padStart(2, "0")}m` : `${minutes}m`;
}

/** Week and month total to a tenth of a minute, such as "0.7m" or "2h 05.5m"; rounds down so it never overstates. */
export function formatPreciseDuration(ms: number): string {
  if (ms <= 0) return "0m";
  const totalTenths = Math.floor(ms / 6_000);
  const hours = Math.floor(totalTenths / 600);
  const minutes = ((totalTenths % 600) / 10).toFixed(1);
  return hours > 0 ? `${hours}h ${minutes.padStart(4, "0")}m` : `${minutes}m`;
}

/** How dark to shade a day, from 0 (no focus) to 4 (two hours or more). */
export function shadeLevel(ms: number): number {
  const minutes = ms / 60_000;
  if (minutes < 1) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}
