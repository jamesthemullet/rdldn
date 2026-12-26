// Where he has a table, and when. The rules are in booking.ts.
import { cancelTable, sundaysToWait } from "./booking";
import { showDate, sundayAfter } from "./calendar";
import { diaryLabel, diaryLine, PUB_WORDS } from "./dialogue";
import { moveWithArrows } from "./menu-keys";
import type { Game } from "./sim";

type Elements = { button: HTMLButtonElement; dialog: HTMLDialogElement; list: HTMLElement };
type Hooks = { canOpen: () => boolean; onOpen: () => void; onCancel: () => void };

export const createDiary = ({ button, dialog, list }: Elements, game: Game, hooks: Hooks) => {
  moveWithArrows(dialog);
  const show = () => {
    const tables = Object.entries(game.bookings).sort(([, a], [, b]) => a - b);
    list.replaceChildren(
      ...tables.map(([id, sunday]) => {
        const { name } = PUB_WORDS[id];
        const wait = sundaysToWait(game, id) ?? 0;
        const entry = document.createElement("li");
        const title = document.createElement("h3");
        title.textContent = `${showDate(sundayAfter(sunday))}: ${name}`;
        const line = document.createElement("p");
        line.textContent = diaryLine(wait);
        entry.append(title, line);
        // Too late to back out on the day.
        if (wait > 0) {
          const cancel = document.createElement("button");
          cancel.type = "button";
          cancel.textContent = "Cancel it";
          cancel.setAttribute("aria-label", `Cancel ${name}`);
          cancel.addEventListener("click", () => {
            cancelTable(game, id);
            hooks.onCancel();
            show();
            dialog.querySelector<HTMLElement>("form button")?.focus();
          });
          entry.append(cancel);
        }
        return entry;
      })
    );
    if (tables.length > 0) return;
    const empty = document.createElement("li");
    empty.textContent = "Nothing. Not a sausage. Not even a small one.";
    list.append(empty);
  };
  button.addEventListener("click", () => {
    if (!hooks.canOpen()) return;
    hooks.onOpen();
    show();
    dialog.showModal();
  });
  return {
    isOpen: () => dialog.open,
    /** Hidden until he has something to put in it. */
    update: () => {
      const waits = Object.keys(game.bookings).map((id) => sundaysToWait(game, id) ?? 0);
      button.hidden = waits.length === 0;
      const label = diaryLabel(waits.length, waits.includes(0));
      if (button.textContent !== label) button.textContent = label;
    },
  };
};
