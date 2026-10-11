import confetti from "canvas-confetti";
import { initAppearance } from "./appearancePanel";
import { initCalendar, renderCalendar } from "./calendarView";
import { isThemeId } from "./appearance";
import { celebrationEmoji, randomEncouragement } from "./encouragement";
import { initFocusView, isFocusOpen, openFocus, renderFocus } from "./focusView";
import { initMusic } from "./musicPlayer";
import { type FocusSession, liveSessions, loadSessions, saveSessions, stoppedSessions } from "./sessions";
import {
  type Task,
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
import {
  type DeletedEntry,
  RETENTION_DAYS,
  daysLeft,
  deleteForever,
  loadTrash,
  moveToTrash,
  purgeExpired,
  restoreFromTrash,
  saveTrash,
} from "./trash";
import "./themes.css";
import "./style.css";

let tasks: Task[] = loadTasks();
let sessions: FocusSession[] = loadSessions();
let trash: DeletedEntry[] = purgeExpired(loadTrash(), Date.now());
saveTrash(trash);

const form = document.querySelector<HTMLFormElement>("#new-task-form")!;
const nameInput = document.querySelector<HTMLInputElement>("#new-task-name")!;
const activeList = document.querySelector<HTMLUListElement>("#active-tasks")!;
const completedList = document.querySelector<HTMLUListElement>("#completed-tasks")!;
const completedSection = document.querySelector<HTMLElement>("#completed-section")!;
const emptyMessage = document.querySelector<HTMLParagraphElement>("#empty-message")!;
const focusHint = document.querySelector<HTMLParagraphElement>("#focus-hint")!;
const celebration = document.querySelector<HTMLDivElement>("#celebration")!;
const celebrationText = document.querySelector<HTMLParagraphElement>("#celebration-text")!;
const celebrationEmojiLabel = document.querySelector<HTMLDivElement>("#celebration-emoji")!;
const trashSection = document.querySelector<HTMLDetailsElement>("#trash-section")!;
const trashCount = document.querySelector<HTMLSpanElement>("#trash-count")!;
const trashList = document.querySelector<HTMLUListElement>("#deleted-tasks")!;
const calendarToggle = document.querySelector<HTMLButtonElement>("#calendar-toggle")!;
const backToTasks = document.querySelector<HTMLButtonElement>("#back-to-tasks")!;
const tasksView = document.querySelector<HTMLElement>("#tasks-view")!;
const calendarView = document.querySelector<HTMLElement>("#calendar-view")!;
const undoBar = document.querySelector<HTMLDivElement>("#undo-bar")!;
const undoMessage = document.querySelector<HTMLSpanElement>("#undo-message")!;
const undoButton = document.querySelector<HTMLButtonElement>("#undo-button")!;

/** The one place task changes go through, so every stopped timer is recorded as a session. */
function update(newTasks: Task[], newTrash: DeletedEntry[] = trash): void {
  const finished = stoppedSessions(tasks, newTasks, Date.now());
  if (finished.length > 0) {
    sessions = [...sessions, ...finished];
    saveSessions(sessions);
  }
  tasks = newTasks;
  trash = newTrash;
  saveTasks(tasks);
  saveTrash(trash);
  render();
}

function showView(view: "tasks" | "calendar"): void {
  const showCalendar = view === "calendar";
  tasksView.hidden = showCalendar;
  calendarView.hidden = !showCalendar;
  calendarToggle.setAttribute("aria-pressed", String(showCalendar));
  calendarToggle.setAttribute("aria-label", showCalendar ? "Close calendar" : "Open calendar");
  if (showCalendar) renderCalendar();
}

function replaceTask(updated: Task): Task[] {
  return tasks.map((task) => (task.id === updated.id ? updated : task));
}

function button(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.className = className;
  element.addEventListener("click", onClick);
  return element;
}

/** Starts a task's timer and switches to its full-screen focus view. */
function startAndFocus(task: Task): void {
  update(startTask(tasks, task.id, Date.now()));
  openFocus(task.id);
}

function toggleTask(task: Task): void {
  if (task.runningSince === null) update(startTask(tasks, task.id, Date.now()));
  else update(replaceTask(pauseTask(task, Date.now())));
}

function renderTask(task: Task): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "task";
  item.classList.toggle("running", task.runningSince !== null);

  let name: HTMLElement;
  if (task.completed) {
    name = document.createElement("span");
  } else {
    // Tapping an unfinished task (anywhere but its buttons) opens its focus view.
    item.classList.add("openable");
    item.addEventListener("click", (event) => {
      if (!(event.target as HTMLElement).closest("button")) openFocus(task.id);
    });
    name = button(task.name, "", () => openFocus(task.id));
    name.setAttribute("aria-label", `Open focus view for ${task.name}`);
  }
  name.classList.add("task-name");
  name.textContent = task.name;

  const time = document.createElement("span");
  time.className = "task-time";
  time.dataset.taskId = task.id;
  time.textContent = formatDuration(elapsedMs(task, Date.now()));

  const actions = document.createElement("div");
  actions.className = "task-actions";
  if (task.completed) {
    actions.append(button("Reopen", "secondary", () => startAndFocus(task)));
  } else if (task.runningSince === null) {
    const label = task.accumulatedMs > 0 ? "Resume" : "Start";
    actions.append(button(label, "primary", () => startAndFocus(task)));
    actions.append(button("Done", "done", () => finish(task)));
  } else {
    actions.append(button("Pause", "secondary", () => update(replaceTask(pauseTask(task, Date.now())))));
    actions.append(button("Done", "done", () => finish(task)));
  }

  const deleteButton = button("×", "delete", () => remove(task));
  deleteButton.setAttribute("aria-label", `Delete ${task.name}`);

  item.append(deleteButton, name, time, actions);
  return item;
}

function daysLeftLabel(entry: DeletedEntry): string {
  const days = daysLeft(entry, Date.now());
  return days === 1 ? "1 day left" : `${days} days left`;
}

/** Permanent deletion needs a second tap within 3 seconds, so one stray tap can't lose a task. */
function deleteForeverButton(entry: DeletedEntry): HTMLButtonElement {
  let armed = false;
  const element = button("Delete forever", "danger", () => {
    if (armed) {
      update(tasks, deleteForever(trash, entry.task.id));
      return;
    }
    armed = true;
    element.textContent = "Tap again to delete";
    window.setTimeout(() => {
      armed = false;
      element.textContent = "Delete forever";
    }, 3000);
  });
  return element;
}

function renderDeletedEntry(entry: DeletedEntry): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "task deleted";

  const name = document.createElement("span");
  name.className = "task-name";
  name.textContent = entry.task.name;

  const details = document.createElement("span");
  details.className = "deleted-details";
  details.textContent = `${formatDuration(entry.task.accumulatedMs)} · ${daysLeftLabel(entry)}`;

  const actions = document.createElement("div");
  actions.className = "task-actions";
  actions.append(
    button("Restore", "secondary", () => {
      const result = restoreFromTrash(tasks, trash, entry.task.id);
      update(result.tasks, result.trash);
    }),
    deleteForeverButton(entry),
  );

  item.append(name, details, actions);
  return item;
}

function render(): void {
  const active = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  activeList.replaceChildren(...active.map(renderTask));
  completedList.replaceChildren(...completed.map(renderTask));
  emptyMessage.hidden = active.length > 0;
  focusHint.hidden = active.length === 0;
  emptyMessage.textContent =
    completed.length > 0 ? "All caught up! 🎉 Add a new task above." : "No tasks yet. Add one above to get started!";
  completedSection.hidden = completed.length === 0;
  trashList.replaceChildren(...trash.map(renderDeletedEntry));
  trashCount.textContent = trash.length.toString();
  trashSection.hidden = trash.length === 0;
  renderCalendar();
  renderFocus();
}

/** Updates only the time labels each second, so buttons are not rebuilt mid-tap. */
function tick(): void {
  const now = Date.now();
  for (const task of tasks) {
    if (task.runningSince === null) continue;
    for (const label of document.querySelectorAll(`[data-task-id="${task.id}"]`)) {
      label.textContent = formatDuration(elapsedMs(task, now));
    }
  }
}

function finish(task: Task): void {
  const done = completeTask(task, Date.now());
  update(replaceTask(done));
  const theme = document.documentElement.dataset.theme;
  const currentTheme = isThemeId(theme) ? theme : "blush";
  celebrationEmojiLabel.textContent = celebrationEmoji(currentTheme);
  celebrate(`${randomEncouragement(currentTheme)}\n${done.name}: ${formatDuration(done.accumulatedMs)}`);
}

let lastDeletedId: string | null = null;
let hideUndoTimer: number | undefined;

function remove(task: Task): void {
  const result = moveToTrash(tasks, trash, task.id, Date.now());
  lastDeletedId = task.id;
  update(result.tasks, result.trash);
  undoMessage.textContent = `Deleted "${task.name}"`;
  undoBar.hidden = false;
  window.clearTimeout(hideUndoTimer);
  hideUndoTimer = window.setTimeout(hideUndo, 5000);
}

function hideUndo(): void {
  undoBar.hidden = true;
  lastDeletedId = null;
}

undoButton.addEventListener("click", () => {
  if (lastDeletedId !== null) {
    const result = restoreFromTrash(tasks, trash, lastDeletedId);
    update(result.tasks, result.trash);
  }
  window.clearTimeout(hideUndoTimer);
  hideUndo();
});

/** Reads the current theme's colors so the confetti matches it. */
function themeColors(names: string[]): string[] {
  const styles = getComputedStyle(document.documentElement);
  return names.map((name) => styles.getPropertyValue(name).trim());
}

let hideCelebrationTimer: number | undefined;

function celebrate(message: string): void {
  void confetti({
    particleCount: 150,
    spread: 80,
    origin: { y: 0.7 },
    colors: themeColors(["--accent", "--timer", "--deco", "--soft"]).concat("#ffffff", "#e8c27a"),
  });
  celebrationText.textContent = message;
  celebration.hidden = false;
  window.clearTimeout(hideCelebrationTimer);
  hideCelebrationTimer = window.setTimeout(() => (celebration.hidden = true), 3500);
}

celebration.addEventListener("click", () => (celebration.hidden = true));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (name === "") {
    nameInput.focus();
    return;
  }
  update([createTask(name), ...tasks]);
  nameInput.value = "";
});

/** Space works like a music player's play/pause, except while typing in a text field. */
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement;
  if (target.matches("input, textarea, select, [contenteditable]") || target.closest("dialog")) return;
  event.preventDefault();
  update(togglePlayPause(tasks, Date.now()));
  const running = tasks.find((task) => task.runningSince !== null);
  if (running !== undefined && !isFocusOpen()) openFocus(running.id);
});

calendarToggle.addEventListener("click", () => showView(calendarView.hidden ? "calendar" : "tasks"));
backToTasks.addEventListener("click", () => showView("tasks"));
initAppearance();
initMusic();
initFocusView({
  getTask: (id) => tasks.find((task) => task.id === id),
  toggle: toggleTask,
  finish,
});
initCalendar(() => [...sessions, ...liveSessions(tasks, Date.now())]);

document.querySelector("#retention-days")!.textContent = RETENTION_DAYS.toString();
render();
window.setInterval(tick, 1000);
/** Keeps the calendar's in-progress time current while it's open. */
window.setInterval(() => {
  if (!calendarView.hidden) renderCalendar();
}, 30_000);
