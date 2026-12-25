// The Roast Passport: a stamp for every roast he has eaten.
import { showDate, sundayAfter } from "./calendar";
import { PASSPORT_EMPTY, PUB_WORDS, passportRank } from "./dialogue";
import { moveWithArrows } from "./menu-keys";
import { PUBS } from "./pubs";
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

const ROASTS = PUBS.flatMap(({ id, slug, roast }) => (roast ? [{ id, slug, ...roast }] : []));

export const pagesOf = ({ eatenAt, stamps }: Pick<Game, "eatenAt" | "stamps">): Page[] =>
  ROASTS.map(({ id, slug, price, score }) => {
    const { name } = PUB_WORDS[id];
    if (!eatenAt.includes(id)) return { id, name, lines: [PASSPORT_EMPTY, `£${price.toFixed(2)}`], isStamped: false };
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
      ],
      isStamped: true,
    };
  });

export const countStamps = ({ eatenAt }: Pick<Game, "eatenAt">) => {
  const stamped = ROASTS.filter(({ id }) => eatenAt.includes(id)).length;
  return { stamped, total: ROASTS.length };
};

type Elements = { button: HTMLButtonElement; dialog: HTMLDialogElement; rank: HTMLElement; list: HTMLElement };

export const createPassport = ({ button, dialog, rank, list }: Elements, game: Game, canOpen: () => boolean, onOpen: () => void) => {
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
    if (!canOpen()) return;
    onOpen();
    const { stamped, total } = countStamps(game);
    rank.textContent = passportRank(stamped, total);
    list.replaceChildren(...pagesOf(game).map(makePage));
    dialog.showModal();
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
