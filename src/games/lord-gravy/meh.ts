// Testing only: marks lines that aren't funny, so they can be rewritten. Remove before release.
import { moveWithArrows } from "./menu-keys";

type Elements = {
  /** Marks the line on screen. */
  mark: HTMLButtonElement;
  /** Opens the list. Hidden until something is on it. */
  open: HTMLButtonElement;
  dialog: HTMLDialogElement;
  list: HTMLTextAreaElement;
  clear: HTMLButtonElement;
};
type Storage = { read: () => string | null; write: (value: string) => void };

export const parseMehs = (raw: string | null): string[] => {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? data.filter((line): line is string => typeof line === "string") : [];
  } catch {
    return [];
  }
};
export const toggleMeh = (lines: string[], line: string): string[] =>
  lines.includes(line) ? lines.filter((other) => other !== line) : [...lines, line];

export const createMeh = ({ mark, open, dialog, list, clear }: Elements, { read, write }: Storage) => {
  let lines = parseMehs(read());
  let current = "";
  moveWithArrows(dialog);

  const show = () => {
    const isMarked = lines.includes(current);
    mark.textContent = isMarked ? "Meh ✓" : "Meh";
    mark.setAttribute("aria-pressed", String(isMarked));
    open.textContent = `Meh list (${lines.length})`;
    open.hidden = lines.length === 0;
  };
  const save = (next: string[]) => {
    lines = next;
    write(JSON.stringify(lines));
    show();
  };

  mark.addEventListener("click", () => save(toggleMeh(lines, current)));
  open.addEventListener("click", () => {
    list.value = lines.join("\n\n");
    dialog.showModal();
    // Selected already, so on a phone it only takes one tap on Copy.
    list.select();
  });
  clear.addEventListener("click", () => {
    save([]);
    dialog.close();
  });
  show();

  return {
    isOpen: () => dialog.open,
    showLine: (line: string) => {
      current = line;
      show();
    },
  };
};
