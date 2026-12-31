// On a phone, everything he doesn't need while walking about is behind one button. See small-screen.css.

type Elements = { hud: HTMLElement; button: HTMLButtonElement; zoom: HTMLElement };

export const createPhoneMenu = ({ hud, button, zoom }: Elements, onOpen: () => void) => {
  const isOpen = () => hud.classList.contains("menu-open");
  const setOpen = (open: boolean) => {
    hud.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Close" : "Menu";
    if (open) onOpen();
  };
  button.addEventListener("click", () => setOpen(!isOpen()));
  // These open something of their own, which would otherwise be on top of the menu.
  hud.addEventListener("click", ({ target }) => {
    if (target instanceof Element && target.closest("[data-closes-menu]")) setOpen(false);
  });
  window.addEventListener("pointerdown", ({ target }) => {
    if (isOpen() && target instanceof Node && !hud.contains(target) && !zoom.contains(target)) setOpen(false);
  });
  window.addEventListener("keydown", ({ key }) => {
    if (key === "Escape" && isOpen()) setOpen(false);
  });
  return {
    /** The menu only exists on a small screen, so turning a tablet round can't leave the game paused. */
    isOpen: () => isOpen() && button.offsetParent !== null,
  };
};
