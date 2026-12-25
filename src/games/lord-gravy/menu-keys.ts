const STEPS: Record<string, -1 | 1> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };

/** Lets the walking keys move between a menu's buttons, instead of doing nothing until he can walk again. */
export const moveWithArrows = (menu: HTMLElement) => {
  menu.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || !(event.target instanceof HTMLElement)) return;
    if (event.target.matches("input, textarea")) {
      // The arrows already do something here, so keep the game's controls from cancelling it.
      if (event.code.startsWith("Arrow")) event.stopPropagation();
      return;
    }
    const step = STEPS[event.code];
    // A key still held down from walking doesn't count.
    if (!step || event.repeat) return;
    event.preventDefault();
    event.stopPropagation();
    const buttons = [...menu.querySelectorAll<HTMLElement>("button, a")].filter((button) => !button.hidden);
    buttons[buttons.indexOf(event.target) + step]?.focus({ preventScroll: true });
  });
};
