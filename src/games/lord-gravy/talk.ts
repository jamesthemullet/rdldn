import type { Conversation } from "./dialogue";
import { moveWithArrows } from "./menu-keys";

/** What the last line of a conversation offers, besides leaving. */
export type Panel = Conversation & {
  action?: { label: string; run: () => void };
  /** Instead of just leaving, he has to pick one of these. */
  choices?: { label: string; run: () => void }[];
  onGuess?: (score: number) => void;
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
  choices: HTMLElement;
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
  const { box, speaker, line, review, action, next, choices, guess, guessInput, guessValue } = elements;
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
    const options = (isLast && panel.choices) || [];
    choices.hidden = options.length === 0;
    next.hidden = options.length > 0;
    choices.replaceChildren(
      ...options.map(({ label, run }) => {
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = label;
        option.addEventListener("click", () => {
          close();
          run();
        });
        return option;
      })
    );
    if (!isLast) next.textContent = "Next";
    else if (isGuessing) next.textContent = "That’s my score";
    else next.textContent = panel.action ? "Not now" : "Right then";
    if (options.length > 0) choices.querySelector("button")?.focus({ preventScroll: true });
    else if (isGuessing) guessInput.focus({ preventScroll: true });
    else if (!action.hidden) action.focus({ preventScroll: true });
    else next.focus({ preventScroll: true });
  };
  const close = () => {
    current = null;
    box.hidden = true;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    onToggle();
  };

  moveWithArrows(box);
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
