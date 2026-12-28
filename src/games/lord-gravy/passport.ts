// The Roast Passport: a stamp for every roast he has eaten.
import { showDate, sundayAfter } from "./calendar";
import { PASSPORT_EMPTY, PUB_WORDS, passportNeeds, passportNotBefore, passportRank, reputationLine, roastRuling } from "./dialogue";
import { moveWithArrows } from "./menu-keys";
import { EVERY_ROAST } from "./pubs";
import type { Game } from "./sim";

export type Page = {
  id: string;
  name: string;
  /** Where to read the review. Only once he has eaten there, because it gives the score away. */
  href?: string;
  /** What it says inside the stamp, or the price of getting one. */
  lines: string[];
  isStamped: boolean;
};

export const pagesOf = ({ eatenAt, stamps }: Pick<Game, "eatenAt" | "stamps">): Page[] =>
  EVERY_ROAST.map(({ id, slug, roast: { price, score }, needs, year }) => {
    const { name } = PUB_WORDS[id];
    if (!eatenAt.includes(id)) {
      const lines = [PASSPORT_EMPTY, `£${price.toFixed(2)}`, ...(needs ? [passportNeeds(needs)] : []), ...(year ? [passportNotBefore(year)] : [])];
      return { id, name, lines, isStamped: false };
    }
    // Anything eaten before there was a passport has no date.
    const stamp = stamps[id];
    return {
      id,
      name,
      href: `/${slug}/`,
      lines: [
        ...(stamp ? [showDate(sundayAfter(stamp.sundays))] : []),
        `Real score: ${score.toFixed(2)}`,
        ...(stamp?.guess === undefined ? [] : [`Lord Gravy said: ${stamp.guess.toFixed(1)}`]),
        ...(stamp?.isRoast === undefined ? [] : [roastRuling(stamp.isRoast)]),
      ],
      isStamped: true,
    };
  });

export const countStamps = ({ eatenAt }: Pick<Game, "eatenAt">) => {
  const stamped = EVERY_ROAST.filter(({ id }) => eatenAt.includes(id)).length;
  return { stamped, total: EVERY_ROAST.length };
};

type Elements = { button: HTMLButtonElement; dialog: HTMLDialogElement; rank: HTMLElement; reputation: HTMLElement; notes: HTMLElement; list: HTMLElement };

type Hooks = { canOpen: () => boolean; onOpen: () => void; reputation: () => number; notes: () => string[] };

export const createPassport = (
  { button, dialog, rank, reputation, notes, list }: Elements,
  game: Game,
  hooks: Hooks
) => {
  moveWithArrows(dialog);
  const makePage = ({ name, href, lines, isStamped }: Page) => {
    const page = document.createElement("li");
    page.classList.toggle("stamped", isStamped);
    const title = document.createElement("h3");
    if (href) {
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = name;
      title.append(link);
    } else title.textContent = name;
    page.append(
      title,
      ...lines.map((line) => {
        const text = document.createElement("p");
        text.textContent = line;
        return text;
      })
    );
    return page;
  };
  const open = () => {
    if (!hooks.canOpen()) return;
    hooks.onOpen();
    const { stamped, total } = countStamps(game);
    rank.textContent = passportRank(stamped, total);
    reputation.textContent = reputationLine(hooks.reputation());
    const written = hooks.notes();
    notes.hidden = written.length === 0;
    notes.replaceChildren(
      ...written.map((note) => {
        const text = document.createElement("p");
        text.textContent = note;
        return text;
      })
    );
    list.replaceChildren(...pagesOf(game).map(makePage));
    dialog.showModal();
    // The button at the bottom has the focus, which would scroll him straight past his notes.
    dialog.scrollTop = 0;
  };
  button.addEventListener("click", open);
  window.addEventListener("keydown", (event) => {
    if (event.code !== "KeyP" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (dialog.open) dialog.close();
    else open();
  });
  return {
    isOpen: () => dialog.open,
    label: () => {
      const { stamped, total } = countStamps(game);
      return `Passport ${stamped}/${total}`;
    },
  };
};
