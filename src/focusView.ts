import { type Task, elapsedMs, formatDuration } from "./tasks";

const appView = document.querySelector<HTMLElement>("main")!;
const focusView = document.querySelector<HTMLElement>("#focus-view")!;
const focusName = document.querySelector<HTMLParagraphElement>("#focus-name")!;
const focusTime = document.querySelector<HTMLParagraphElement>("#focus-time")!;
const focusStatus = document.querySelector<HTMLParagraphElement>("#focus-status")!;
const toggleButton = document.querySelector<HTMLButtonElement>("#focus-toggle")!;
const doneButton = document.querySelector<HTMLButtonElement>("#focus-done")!;
const backButton = document.querySelector<HTMLButtonElement>("#focus-back")!;
const fullscreenButton = document.querySelector<HTMLButtonElement>("#fullscreen-toggle")!;

/** What the focus view needs from the task list, which owns the tasks. */
export interface FocusActions {
  getTask: (id: string) => Task | undefined;
  /** Pauses the task if it's running, otherwise starts it. */
  toggle: (task: Task) => void;
  finish: (task: Task) => void;
  /** Called after the focus view opens for a task (its id) or closes (with the id of the task it showed). */
  shown: (open: boolean, id: string) => void;
}

let actions: FocusActions;
let focusedId: string | null = null;

export function isFocusOpen(): boolean {
  return focusedId !== null;
}

export function openFocus(id: string): void {
  focusedId = id;
  // The view that goes away is hidden last: a hidden element loses its animations, so a message moving across must
  // leave while both views are still showing (nothing is drawn in between, so this never flickers).
  focusView.hidden = false;
  renderFocus();
  actions.shown(true, id);
  appView.hidden = true;
}

export function closeFocus(): void {
  const closedId = focusedId;
  focusedId = null;
  appView.hidden = false;
  if (closedId !== null) actions.shown(false, closedId);
  focusView.hidden = true;
  if (document.fullscreenElement) void document.exitFullscreen();
}

/** Redraws the focus view; closes it if its task was finished or no longer exists. */
export function renderFocus(): void {
  if (focusedId === null) return;
  const task = actions.getTask(focusedId);
  if (task === undefined || task.completed) {
    closeFocus();
    return;
  }
  const running = task.runningSince !== null;
  focusView.classList.toggle("running", running);
  focusName.textContent = task.name;
  focusTime.dataset.taskId = task.id;
  focusTime.textContent = formatDuration(elapsedMs(task, Date.now()));
  focusStatus.hidden = running;
  toggleButton.textContent = running ? "Pause" : "Resume";
  toggleButton.className = running ? "secondary" : "primary";
}

function updateFullscreenButton(): void {
  const isFullscreen = document.fullscreenElement !== null;
  fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
  fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit full screen" : "Enter full screen");
}

export function initFocusView(focusActions: FocusActions): void {
  actions = focusActions;
  const withTask = (run: (task: Task) => void) => () => {
    const task = focusedId === null ? undefined : actions.getTask(focusedId);
    if (task !== undefined) run(task);
  };
  toggleButton.addEventListener("click", withTask(actions.toggle));
  doneButton.addEventListener("click", withTask(actions.finish));
  backButton.addEventListener("click", closeFocus);

  // iPhones don't allow web pages to go full screen, so the button only appears where it works.
  fullscreenButton.hidden = !document.fullscreenEnabled;
  fullscreenButton.addEventListener("click", () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    // Some embedded browsers refuse full screen; the focus view still fills the window, so nothing else is needed.
    else document.documentElement.requestFullscreen().catch(() => undefined);
  });
  document.addEventListener("fullscreenchange", updateFullscreenButton);

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      isFocusOpen() &&
      !document.fullscreenElement &&
      !document.querySelector("dialog[open]")
    ) {
      closeFocus();
    }
  });
}
