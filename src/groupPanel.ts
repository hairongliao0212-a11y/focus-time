import { closeOnOutsideClick } from "./dialogs";
import { GROUP_COLOR_COUNT, type TaskGroup, groupColor } from "./groups";

/** What the panel can ask the app to do; the app owns the groups and saves them. */
export interface GroupActions {
  groups(): TaskGroup[];
  add(name: string): TaskGroup;
  change(id: string, update: Partial<Pick<TaskGroup, "name" | "color">>): void;
  remove(id: string): void;
  /** Called whenever the panel closes, whether or not a group was added. */
  closed(): void;
}

const panel = document.querySelector<HTMLDialogElement>("#group-panel")!;
const closeButton = document.querySelector<HTMLButtonElement>("#group-close")!;
const form = document.querySelector<HTMLFormElement>("#new-group-form")!;
const nameInput = document.querySelector<HTMLInputElement>("#new-group-name")!;
const emptyMessage = document.querySelector<HTMLParagraphElement>("#group-empty")!;
const list = document.querySelector<HTMLUListElement>("#group-list")!;

let actions: GroupActions;
/** Set when the panel was opened to make a group for a new task; that group is handed back, then the panel closes. */
let onCreated: ((group: TaskGroup) => void) | null = null;

function colorChoices(group: TaskGroup): HTMLDivElement {
  const choices = document.createElement("div");
  choices.className = "group-colors";
  for (let color = 0; color < GROUP_COLOR_COUNT; color++) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `group-color-${group.id}`;
    input.checked = color === group.color;
    input.dataset.focusId = `${group.id}-color-${color}`;
    input.setAttribute("aria-label", `Color ${color + 1} for ${group.name}`);
    input.addEventListener("change", () => actions.change(group.id, { color }));

    const option = document.createElement("label");
    option.className = "group-color";
    option.style.setProperty("--group-color", groupColor(color));
    option.append(input);
    choices.append(option);
  }
  return choices;
}

function renderGroupRow(group: TaskGroup): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "group-row";

  const name = document.createElement("input");
  name.type = "text";
  name.maxLength = 40;
  name.value = group.name;
  name.dataset.focusId = `${group.id}-name`;
  name.setAttribute("aria-label", `Rename ${group.name}`);
  name.addEventListener("change", () => {
    const newName = name.value.trim();
    if (newName === "") name.value = group.name;
    else actions.change(group.id, { name: newName });
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete group-delete";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `Delete group ${group.name} (its tasks are kept)`);
  deleteButton.addEventListener("click", () => actions.remove(group.id));

  item.append(name, deleteButton, colorChoices(group));
  return item;
}

/** Rebuilds the list, keeping keyboard focus on the same control so editing isn't interrupted. */
export function renderGroupPanel(): void {
  const focusId = (document.activeElement as HTMLElement | null)?.dataset.focusId;
  const groups = actions.groups();
  list.replaceChildren(...groups.map(renderGroupRow));
  emptyMessage.hidden = groups.length > 0;
  if (focusId !== undefined) list.querySelector<HTMLElement>(`[data-focus-id="${CSS.escape(focusId)}"]`)?.focus();
}

export function openGroupPanel(created?: (group: TaskGroup) => void): void {
  onCreated = created ?? null;
  renderGroupPanel();
  panel.showModal();
  nameInput.focus();
}

export function initGroupPanel(groupActions: GroupActions): void {
  actions = groupActions;
  closeButton.addEventListener("click", () => panel.close());
  panel.addEventListener("close", () => {
    onCreated = null;
    actions.closed();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (name === "") {
      nameInput.focus();
      return;
    }
    const group = actions.add(name);
    nameInput.value = "";
    if (onCreated !== null) {
      onCreated(group);
      panel.close();
    }
  });
  closeOnOutsideClick(panel);
}
