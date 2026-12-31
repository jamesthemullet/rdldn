// The departure board in each station. The rules are in trains.ts.
import { ASK_FOR_JOB, TUBE_WORDS } from "./dialogue";
import { moveWithArrows } from "./menu-keys";
import type { Game } from "./sim";
import { fareFrom, isStationOpen, STATIONS, type StationId, type Trip, tripsFrom } from "./trains";

type Elements = { dialog: HTMLDialogElement; title: HTMLElement; note: HTMLElement; announcement: HTMLElement; fare: HTMLElement; list: HTMLElement; work: HTMLButtonElement };

export const createTubeBoard = ({ dialog, title, note, announcement, fare, list, work }: Elements, game: Game, { onGo, onWork, announce }: { onGo: (trip: Trip, fare: number) => void; onWork: () => void; announce: () => string }) => {
  moveWithArrows(dialog);
  work.textContent = ASK_FOR_JOB;
  work.addEventListener("click", () => {
    dialog.close();
    onWork();
  });
  const makeRow = (trip: Trip, price: number) => {
    const { to, lines } = trip;
    const row = document.createElement("li");
    row.dataset.line = lines[0];
    const name = document.createElement("h3");
    name.textContent = to.name;
    const way = document.createElement("p");
    row.append(name, way);
    if (!isStationOpen(game, to)) {
      way.textContent = TUBE_WORDS.notOpen;
      return row;
    }
    way.textContent = TUBE_WORDS.way(trip);
    const go = document.createElement("button");
    go.type = "button";
    go.textContent = TUBE_WORDS.go(price);
    go.setAttribute("aria-label", `${to.name}: ${TUBE_WORDS.go(price)}`);
    go.disabled = game.money < price;
    go.addEventListener("click", () => {
      dialog.close();
      onGo(trip, price);
    });
    row.append(go);
    return row;
  };
  return {
    isOpen: () => dialog.open,
    open: (from: StationId) => {
      const price = fareFrom(from, game);
      title.textContent = `${STATIONS[from].name} station`;
      note.textContent = TUBE_WORDS.notes[from];
      announcement.textContent = announce();
      fare.textContent = TUBE_WORDS.fare(price, game.money);
      list.replaceChildren(...tripsFrom(from).map((trip) => makeRow(trip, price)));
      work.hidden = !STATIONS[from].isBusy;
      dialog.showModal();
      dialog.querySelector<HTMLElement>("button:not(:disabled)")?.focus();
    },
  };
};
