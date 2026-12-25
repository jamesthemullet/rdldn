import type { Conversation } from "./dialogue";

/** What the last line of a conversation offers, besides leaving. */
export type Panel = Conversation & {
  action?: { label: string; run: () => void };
  onGuess?: (score: number) => void;
  /** What the button that isn't the action says on the last line. */
  nextLabel?: string;
  /** Runs once the last line has been read. */
  onDone?: () => void;
};

type Elements = {
  box: HTMLElement;
  speaker: HTMLElement;
  line: HTMLElement;
  review: HTMLAnchorElement;
  action: HTMLButtonElement;
  next: HTMLButtonElement;
  guess: HTMLElement;
  guessInput: HTMLInputElement;
  guessValue: HTMLElement;
};

export const createTalk = (
  elements: Elements,
  onToggle: () => void,
  /** Told about each line as it appears. */
  onLine: (line: string) => void
) => {
  const { box, speaker, line, review, action, next, guess, guessInput, guessValue } = elements;
  let current: { panel: Panel; at: number } | null = null;

  const showGuess = () => {
    guessValue.textContent = Number(guessInput.value).toFixed(1);
  };
  const show = () => {
    if (!current) return;
    const { panel, at } = current;
    const isLast = at === panel.lines.length - 1;
    const isGuessing = isLast && Boolean(panel.onGuess);
    speaker.textContent = panel.speaker;
    line.textContent = panel.lines[at];
    onLine(`${panel.speaker}: ${panel.lines[at]}`);
    review.hidden = !isLast || !panel.reviewSlug;
    if (panel.reviewSlug) review.href = `/${panel.reviewSlug}/`;
    action.hidden = !isLast || !panel.action;
    action.textContent = panel.action?.label ?? "";
    guess.hidden = !isGuessing;
    if (!isLast) next.textContent = "Next";
    else if (isGuessing) next.textContent = "That’s my score";
    else if (panel.nextLabel) next.textContent = panel.nextLabel;
    else next.textContent = panel.action ? "Not now" : "Right then";
    if (isGuessing) guessInput.focus({ preventScroll: true });
    else if (!action.hidden) action.focus({ preventScroll: true });
    else next.focus({ preventScroll: true });
  };
  const close = () => {
    current = null;
    box.hidden = true;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    onToggle();
  };

  guessInput.addEventListener("input", showGuess);
  next.addEventListener("click", () => {
    if (!current) return;
    const { panel, at } = current;
    if (at < panel.lines.length - 1) {
      current.at += 1;
      show();
      return;
    }
    close();
    panel.onGuess?.(Number(guessInput.value));
    panel.onDone?.();
  });
  action.addEventListener("click", () => {
    const run = current?.panel.action?.run;
    close();
    run?.();
  });

  return {
    isOpen: () => current !== null,
    open: (panel: Panel) => {
      current = { panel, at: 0 };
      guessInput.value = "5";
      showGuess();
      box.hidden = false;
      show();
      onToggle();
    },
  };
};
