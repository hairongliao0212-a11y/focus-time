import { celebrateInStyle } from "./confettiStyles";
import { initAppearance, milestonesEnabled } from "./appearancePanel";
import { initArtCompanion } from "./artCompanion";
import { initCompanion } from "./companion";
import {
  LAST_SEEN_INTERVAL_MS,
  awayPromptDelay,
  loadLastSeen,
  pauseAt,
  removeAwayTime,
  saveLastSeen,
  shouldPauseOnReopen,
} from "./awayTime";
import { initCalendar, renderCalendar } from "./calendarView";
import { isArtStyleId, isThemeId } from "./appearance";
import { closeOnOutsideClick } from "./dialogs";
import { type Mood, milestonePhrase, randomEncouragement } from "./encouragement";
import { initFocusView, isFocusOpen, openFocus, renderFocus } from "./focusView";
import { initGroupPanel, openGroupPanel, renderGroupPanel } from "./groupPanel";
import { type TaskGroup, createGroup, deleteGroup, groupColor, loadGroups, saveGroups } from "./groups";
import { celebrateMilestone, clearMilestone, moveMilestone, placeMilestone } from "./milestoneCelebration";
import { scheduleLabel } from "./schedule";
import { initSchedulePanel, openSchedulePanel } from "./schedulePanel";
import { MilestoneTracker, formatFocusLength, milestoneInterval } from "./milestones";
import {
  ALL_TIME,
  type FocusSession,
  dailyTotals,
  dayKey,
  dayTotal,
  liveSessions,
  loadSessions,
  saveSessions,
  stoppedSessions,
  withCurrentGroups,
} from "./sessions";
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
// Art styles come after the base styles so their colors and shapes win while they're on.
import "./art/surrealism.css";
import "./art/artNouveau.css";
import "./art/popArt.css";
import "./art/cubism.css";
import "./art/artDeco.css";
import "./art/impressionism.css";
import "./art/inkWash.css";
import "./art/ukiyoe.css";

let tasks: Task[] = loadTasks();
let sessions: FocusSession[] = loadSessions();
let trash: DeletedEntry[] = purgeExpired(loadTrash(), Date.now());
saveTrash(trash);
let groups: TaskGroup[] = loadGroups();
/** The group new tasks go into, or null for none; kept between tasks so adding several to one group is quick. */
let newTaskGroupId: string | null = null;

const form = document.querySelector<HTMLFormElement>("#new-task-form")!;
const nameInput = document.querySelector<HTMLInputElement>("#new-task-name")!;
const newTaskGroup = document.querySelector<HTMLSelectElement>("#new-task-group")!;
const groupsOpen = document.querySelector<HTMLButtonElement>("#groups-open")!;
const activeList = document.querySelector<HTMLUListElement>("#active-tasks")!;
const completedList = document.querySelector<HTMLUListElement>("#completed-tasks")!;
const completedSection = document.querySelector<HTMLElement>("#completed-section")!;
const emptyMessage = document.querySelector<HTMLParagraphElement>("#empty-message")!;
const focusHint = document.querySelector<HTMLParagraphElement>("#focus-hint")!;
const celebration = document.querySelector<HTMLDivElement>("#celebration")!;
const celebrationText = document.querySelector<HTMLParagraphElement>("#celebration-text")!;
const trashSection = document.querySelector<HTMLDetailsElement>("#trash-section")!;
const trashCount = document.querySelector<HTMLSpanElement>("#trash-count")!;
const trashList = document.querySelector<HTMLUListElement>("#deleted-tasks")!;
const calendarToggle = document.querySelector<HTMLButtonElement>("#calendar-toggle")!;
const backToTasks = document.querySelector<HTMLButtonElement>("#back-to-tasks")!;
const tasksView = document.querySelector<HTMLElement>("#tasks-view")!;
const calendarView = document.querySelector<HTMLElement>("#calendar-view")!;
const awayPanel = document.querySelector<HTMLDialogElement>("#away-panel")!;
const awayMessage = document.querySelector<HTMLParagraphElement>("#away-message")!;
const awayKeep = document.querySelector<HTMLButtonElement>("#away-keep")!;
const awayRemove = document.querySelector<HTMLButtonElement>("#away-remove")!;
const noticeBar = document.querySelector<HTMLDivElement>("#notice-bar")!;
const undoBar = document.querySelector<HTMLDivElement>("#undo-bar")!;
const undoMessage = document.querySelector<HTMLSpanElement>("#undo-message")!;
const undoButton = document.querySelector<HTMLButtonElement>("#undo-button")!;
const focusMilestone = document.querySelector<HTMLDivElement>("#focus-milestone")!;

/**
 * The one place task changes go through, so every stopped timer is recorded as a session. `stoppedAt` is when
 * stopped timers stopped: usually now, but earlier when pausing at the moment the app was closed or left.
 */
function update(newTasks: Task[], newTrash: DeletedEntry[] = trash, stoppedAt: number = Date.now()): void {
  const finished = stoppedSessions(tasks, newTasks, stoppedAt);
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

/** Saves a change to the groups, along with any change it made to the tasks. */
function updateGroups(newGroups: TaskGroup[], newTasks: Task[] = tasks): void {
  groups = newGroups;
  saveGroups(groups);
  update(newTasks);
}

function findGroup(id: string | null | undefined): TaskGroup | undefined {
  return groups.find((group) => group.id === id);
}

const NEW_GROUP = "new";

function groupOptions(): HTMLOptionElement[] {
  return [new Option("No group", ""), ...groups.map((group) => new Option(group.name, group.id))];
}

function renderNewTaskGroup(): void {
  if (findGroup(newTaskGroupId) === undefined) newTaskGroupId = null;
  newTaskGroup.replaceChildren(...groupOptions(), new Option("+ New group…", NEW_GROUP));
  newTaskGroup.value = newTaskGroupId ?? "";
}

/** The group picker on a task card; it only appears once there is a group to pick. */
function taskGroupPicker(task: Task, group: TaskGroup | undefined): HTMLLabelElement {
  const picker = document.createElement("label");
  picker.className = "task-group";
  const dot = document.createElement("span");
  dot.className = "group-dot";
  const select = document.createElement("select");
  select.setAttribute("aria-label", `Group for ${task.name}`);
  select.append(...groupOptions());
  select.value = group?.id ?? "";
  select.addEventListener("change", () => update(replaceTask({ ...task, groupId: select.value || undefined })));
  picker.append(dot, select);
  return picker;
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

/** "Schedule", or when it's planned for; either opens the schedule panel. */
function scheduleButton(task: Task): HTMLButtonElement {
  const label = task.schedule === undefined ? "Schedule" : `Scheduled ${scheduleLabel(task.schedule.start)}`;
  const element = button(label, "text-button task-schedule", () => openSchedulePanel(task));
  element.setAttribute("aria-label", `${label} for ${task.name}`);
  return element;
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
      if (!(event.target as HTMLElement).closest("button, label, select")) openFocus(task.id);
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

  const group = findGroup(task.groupId);
  if (group !== undefined) {
    item.classList.add("grouped");
    item.style.setProperty("--group-color", groupColor(group.color));
  }
  item.append(deleteButton);
  if (groups.length > 0) item.append(taskGroupPicker(task, group));
  // Where this task's 25-minute message shows while the task list is open.
  const milestoneSlot = document.createElement("div");
  milestoneSlot.className = "task-milestone";
  milestoneSlot.dataset.milestoneFor = task.id;
  milestoneSlot.setAttribute("aria-live", "polite");
  placeMilestone(task.id, milestoneSlot);

  item.append(name, time, milestoneSlot);
  if (!task.completed) item.append(scheduleButton(task));
  item.append(actions);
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
  if (completed.length > 0) {
    // The celebration is a little symbol of the style's own, different from the one in the subtitle.
    const mark = document.createElement("span");
    mark.className = "done-mark";
    mark.setAttribute("aria-hidden", "true");
    emptyMessage.replaceChildren("All caught up! ", mark, " Add a new task above.");
  } else {
    emptyMessage.textContent = "No tasks yet. Add one above to get started!";
  }
  completedSection.hidden = completed.length === 0;
  trashList.replaceChildren(...trash.map(renderDeletedEntry));
  trashCount.textContent = trash.length.toString();
  trashSection.hidden = trash.length === 0;
  renderNewTaskGroup();
  renderGroupPanel();
  renderCalendar();
  renderFocus();
}

const milestoneMs = milestoneInterval();
const milestones = new MilestoneTracker(milestoneMs);

/** The mood celebrations take: the art style's own, or in Classic the color theme's. */
function currentMood(): Mood {
  const { art, theme } = document.documentElement.dataset;
  if (isArtStyleId(art) && art !== "classic") return art;
  return isThemeId(theme) ? theme : "blush";
}

/** The last second the app ticked while on screen: when you left, even if the "hidden" signal arrives late. */
let lastVisibleTick = Date.now();

/** Updates only the time labels each second, so buttons are not rebuilt mid-tap, and checks for milestones. */
function tick(): void {
  const now = Date.now();
  if (document.visibilityState === "visible") lastVisibleTick = now;
  checkPresence(now);
  for (const task of tasks) {
    if (task.runningSince === null) continue;
    const elapsed = elapsedMs(task, now);
    for (const label of document.querySelectorAll(`[data-task-id="${task.id}"]`)) {
      label.textContent = formatDuration(elapsed);
    }
    // Checked even when turned off, so switching it on later doesn't celebrate milestones already passed.
    const reached = milestones.check(task.id, elapsed);
    if (reached !== null && milestonesEnabled()) {
      const mood = currentMood();
      const headline = `${formatFocusLength(reached * milestoneMs)} of focus.`;
      const cardSlot = document.querySelector<HTMLElement>(`[data-milestone-for="${task.id}"]`);
      const place = isFocusOpen() || cardSlot === null ? { slot: focusMilestone } : { slot: cardSlot, taskId: task.id };
      celebrateMilestone(`${headline} ${milestonePhrase(mood)}`.split(" "), wordColors(), place, mood);
    }
  }
}

function finish(task: Task): void {
  // The Done celebration replaces any 25-minute message still on screen.
  clearMilestone();
  const done = completeTask(task, Date.now());
  update(replaceTask(done));
  celebrate(`${randomEncouragement(currentMood())}\n${done.name}: ${formatDuration(done.accumulatedMs)}`);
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

/** The theme's colors for the words of the 25-minute message. */
function wordColors(): string[] {
  return themeColors(["--word-1", "--word-2", "--word-3", "--word-4"]);
}

function confettiColors(): string[] {
  return themeColors(["--accent", "--timer", "--deco", "--soft"]).concat("#ffffff", "#e8c27a");
}

let hideNoticeTimer: number | undefined;

function showNotice(message: string): void {
  noticeBar.textContent = message;
  noticeBar.hidden = false;
  window.clearTimeout(hideNoticeTimer);
  hideNoticeTimer = window.setTimeout(() => (noticeBar.hidden = true), 6000);
}

function runningTaskNames(): string {
  return tasks
    .filter((task) => task.runningSince !== null)
    .map((task) => `"${task.name}"`)
    .join(" and ");
}

/** If the app was really closed (not refreshed) with a timer running, pause it as of the moment it closed. */
function pauseIfClosedWhileRunning(): void {
  const closedAt = loadLastSeen();
  if (closedAt === null || !shouldPauseOnReopen(closedAt, Date.now(), tasks)) return;
  const names = runningTaskNames();
  update(pauseAt(tasks, closedAt), trash, closedAt);
  const time = new Date(closedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  showNotice(`Paused ${names} when you closed the app at ${time}.`);
}

const promptAfter = awayPromptDelay();

/** When you left the app (switched apps or hid it), or null while you're here. */
let leftAt: number | null = null;

function markLeft(time: number): void {
  leftAt ??= time;
}

/** On coming back after a long time away with a timer running, asks whether to count that time. */
function markReturned(): void {
  if (document.visibilityState !== "visible" || !document.hasFocus()) return;
  const awayStart = leftAt;
  const returnedAt = Date.now();
  leftAt = null;
  if (awayStart === null || returnedAt - awayStart < promptAfter) return;
  if (!tasks.some((task) => task.runningSince !== null)) return;
  awayMessage.textContent = `You were away for ${formatFocusLength(returnedAt - awayStart)} while ${runningTaskNames()} was running. Count that time?`;
  // Only the time away is removed; time spent reading this question counts, since you're back.
  awayRemove.onclick = () => {
    update(removeAwayTime(tasks, awayStart, returnedAt), trash, awayStart);
    awayPanel.close();
    showNotice("Removed the time you were away.");
  };
  if (!awayPanel.open) awayPanel.showModal();
}

/**
 * Checked every second: you're here when the page is showing and the browser is the app you're using.
 * Checking rather than only listening matters, because switching apps doesn't always send a focus signal.
 */
function checkPresence(now: number): void {
  const here = document.visibilityState === "visible" && document.hasFocus();
  if (here) markReturned();
  else markLeft(now);
}

/** Signals give quicker, more exact times than the once-a-second check when the browser sends them. */
function watchTimeAway(): void {
  document.addEventListener("visibilitychange", () => {
    // Some browsers (and phones that freeze background pages) deliver this signal late, so use the last tick.
    if (document.visibilityState === "hidden") markLeft(Math.min(Date.now(), lastVisibleTick + 1000));
    else markReturned();
  });
  window.addEventListener("focus", () => markReturned());
  awayKeep.addEventListener("click", () => awayPanel.close());
  closeOnOutsideClick(awayPanel);

  // Keep noting that the app is open; on closing, note the exact moment where the browser allows it.
  saveLastSeen(Date.now());
  window.setInterval(() => saveLastSeen(Date.now()), LAST_SEEN_INTERVAL_MS);
  window.addEventListener("pagehide", () => saveLastSeen(Date.now()));
}

let hideCelebrationTimer: number | undefined;

function celebrate(message: string): void {
  celebrateInStyle(currentMood(), true, { x: 0.5, y: 0.7 }, confettiColors());
  // The first line (the encouragement) gets its own span, so a style can color it apart from the task and its time.
  const [cheer, ...rest] = message.split("\n");
  const cheerLine = document.createElement("span");
  cheerLine.className = "cheer";
  cheerLine.append(...withNumerals(cheer));
  celebrationText.replaceChildren(cheerLine, "\n", ...withNumerals(rest.join("\n")));
  celebration.hidden = false;
  window.clearTimeout(hideCelebrationTimer);
  hideCelebrationTimer = window.setTimeout(() => (celebration.hidden = true), 3500);
}

/** Text with each number (such as the task's time) in its own span, so a style can set them apart, as Ink wash does. */
function withNumerals(text: string): (string | HTMLSpanElement)[] {
  return text.split(/(\d[\d:]*)/).map((part, index) => {
    if (index % 2 === 0) return part;
    const numeral = document.createElement("span");
    numeral.className = "numeral";
    numeral.textContent = part;
    return numeral;
  });
}

celebration.addEventListener("click", () => (celebration.hidden = true));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (name === "") {
    nameInput.focus();
    return;
  }
  update([createTask(name, newTaskGroupId ?? undefined), ...tasks]);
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

newTaskGroup.addEventListener("change", () => {
  if (newTaskGroup.value !== NEW_GROUP) {
    newTaskGroupId = newTaskGroup.value || null;
    return;
  }
  openGroupPanel((group) => {
    newTaskGroupId = group.id;
    renderNewTaskGroup();
  });
});
groupsOpen.addEventListener("click", () => openGroupPanel());

calendarToggle.addEventListener("click", () => showView(calendarView.hidden ? "calendar" : "tasks"));
backToTasks.addEventListener("click", () => showView("tasks"));
initAppearance();
initSchedulePanel((taskId, schedule) => {
  const task = tasks.find((candidate) => candidate.id === taskId);
  if (task !== undefined) update(replaceTask({ ...task, schedule }));
});
initCompanion();
initArtCompanion(() => {
  const now = Date.now();
  return dayTotal(dailyTotals([...sessions, ...liveSessions(tasks, now)]), dayKey(new Date(now)), ALL_TIME);
});
initFocusView({
  getTask: (id) => tasks.find((task) => task.id === id),
  toggle: toggleTask,
  finish,
  // A 25-minute message on screen follows the view: into the focus view, and back to its task's box in the list.
  shown: (open, id) => {
    const cardSlot = document.querySelector<HTMLElement>(`[data-milestone-for="${id}"]`);
    if (open) moveMilestone({ slot: focusMilestone });
    else if (cardSlot !== null) moveMilestone({ slot: cardSlot, taskId: id });
  },
});
initGroupPanel({
  groups: () => groups,
  add: (name) => {
    const group = createGroup(name, groups);
    updateGroups([...groups, group]);
    return group;
  },
  change: (id, changes) => updateGroups(groups.map((group) => (group.id === id ? { ...group, ...changes } : group))),
  remove: (id) => {
    const result = deleteGroup(groups, tasks, id);
    updateGroups(result.groups, result.tasks);
  },
  // Puts the new-task picker back on a real group if "New group…" was chosen and then cancelled.
  closed: renderNewTaskGroup,
});
initCalendar(
  () =>
    withCurrentGroups(
      [...sessions, ...liveSessions(tasks, Date.now())],
      [...tasks, ...trash.map((entry) => entry.task)],
    ),
  () => groups,
);

document.querySelector("#retention-days")!.textContent = RETENTION_DAYS.toString();
render();
pauseIfClosedWhileRunning();
watchTimeAway();
window.setInterval(tick, 1000);
/** Keeps the calendar's in-progress time current while it's open. */
window.setInterval(() => {
  if (!calendarView.hidden) renderCalendar();
}, 30_000);
