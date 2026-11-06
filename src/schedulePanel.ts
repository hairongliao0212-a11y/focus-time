import { closeOnOutsideClick } from "./dialogs";
import {
  SCHEDULE_LENGTHS,
  type Schedule,
  dateInputValue,
  googleCalendarLink,
  nextHalfHour,
  scheduleStart,
  timeInputValue,
} from "./schedule";
import type { Task } from "./tasks";

/** Saves a task's plan, or clears it when the plan is undefined; the app owns the tasks. */
type SaveSchedule = (taskId: string, schedule: Schedule | undefined) => void;

const panel = document.querySelector<HTMLDialogElement>("#schedule-panel")!;
const closeButton = document.querySelector<HTMLButtonElement>("#schedule-close")!;
const taskName = document.querySelector<HTMLParagraphElement>("#schedule-task")!;
const form = document.querySelector<HTMLFormElement>("#schedule-form")!;
const dateInput = document.querySelector<HTMLInputElement>("#schedule-date")!;
const timeInput = document.querySelector<HTMLInputElement>("#schedule-time")!;
const lengthSelect = document.querySelector<HTMLSelectElement>("#schedule-length")!;
const error = document.querySelector<HTMLParagraphElement>("#schedule-error")!;
const clearSection = document.querySelector<HTMLDivElement>("#schedule-clear-section")!;
const clearButton = document.querySelector<HTMLButtonElement>("#schedule-clear")!;

let save: SaveSchedule;
let task: Task | null = null;

function lengthLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function showError(message: string): void {
  error.textContent = message;
  error.hidden = false;
}

/** Opens the panel for one task, filled in with its plan, or the next half hour for an hour. */
export function openSchedulePanel(scheduled: Task): void {
  task = scheduled;
  const plan = scheduled.schedule ?? { start: nextHalfHour(Date.now()), minutes: 60 };
  taskName.textContent = scheduled.name;
  dateInput.value = dateInputValue(plan.start);
  timeInput.value = timeInputValue(plan.start);
  lengthSelect.value = String(plan.minutes);
  error.hidden = true;
  clearSection.hidden = scheduled.schedule === undefined;
  panel.showModal();
}

export function initSchedulePanel(saveSchedule: SaveSchedule): void {
  save = saveSchedule;
  lengthSelect.append(...SCHEDULE_LENGTHS.map((minutes) => new Option(lengthLabel(minutes), String(minutes))));
  closeButton.addEventListener("click", () => panel.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (task === null) return;
    const start = scheduleStart(dateInput.value, timeInput.value);
    if (start === null) {
      showError("Pick a day and a start time.");
      return;
    }
    if (start < Date.now()) {
      showError("That time has already passed. Pick a later one.");
      return;
    }
    const plan = { start, minutes: Number(lengthSelect.value) };
    // Opened here, during the tap, so the browser doesn't block it as a pop-up.
    window.open(googleCalendarLink(task.name, plan), "_blank", "noopener");
    save(task.id, plan);
    panel.close();
  });
  clearButton.addEventListener("click", () => {
    if (task !== null) save(task.id, undefined);
    panel.close();
  });
  closeOnOutsideClick(panel);
}
