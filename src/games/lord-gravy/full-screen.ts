// Hides the browser's own bars. Android can do it from a tap, but an iPhone only does it for a game on the Home Screen.

/** Has to match the media query in small-screen.css. */
const SMALL_SCREEN = "(any-pointer: coarse) and (max-width: 700px), (any-pointer: coarse) and (max-height: 500px)";

type Elements = { button: HTMLButtonElement; hint: HTMLElement };
type Storage = { read: () => string | null; write: (value: string) => void };

export const createFullScreen = ({ button, hint }: Elements, { read, write }: Storage) => {
  // Only Apple's phones and tablets have this. It's true once the game has been opened from the Home Screen.
  const isOnHomeScreen = "standalone" in navigator ? navigator.standalone : undefined;
  button.hidden = !document.fullscreenEnabled;
  hint.hidden = document.fullscreenEnabled === true || isOnHomeScreen !== false;
  if (button.hidden) return;

  const enter = async () => {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch {
      // The browser said no. The game still works, just with the bars showing.
    }
  };
  const showState = () => {
    button.textContent = `Full screen: ${document.fullscreenElement ? "on" : "off"}`;
  };
  document.addEventListener("fullscreenchange", showState);
  showState();

  button.addEventListener("click", async () => {
    const isLeaving = document.fullscreenElement !== null;
    write(isLeaving ? "off" : "on");
    await (isLeaving ? document.exitFullscreen() : enter());
  });

  // Browsers only allow it after a tap, so the first one does it. Just the once, or nobody could swipe their way out.
  const onFirstTap = ({ target, pointerType }: PointerEvent) => {
    if (pointerType !== "touch") return;
    // The button is about to do it anyway, and a link is about to go somewhere else.
    if (target instanceof Element && target.closest("a, #full-screen")) return;
    window.removeEventListener("pointerup", onFirstTap);
    if (!document.fullscreenElement && read() !== "off" && window.matchMedia(SMALL_SCREEN).matches) enter();
  };
  window.addEventListener("pointerup", onFirstTap);
};
