/**
 * Closes a dialog when the dimmed backdrop outside it is clicked. Clicks on the dialog's own padding
 * also target the dialog, so the position is checked too; keyboard "clicks" target the focused control.
 */
export function closeOnOutsideClick(dialog: HTMLDialogElement): void {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.close();
  });
}
