// The departure board in each station. The rules are in trains.ts.
import { ASK_FOR_JOB, TUBE_WORDS } from "./dialogue";
import { moveWithArrows } from "./menu-keys";
import type { Game } from "./sim";
import { isStationOpen, STATIONS, type StationId, type Trip, TUBE_FARE, tripsFrom } from "./trains";

type Elements = { dialog: HTMLDialogElement; title: HTMLElement; note: HTMLElement; announcement: HTMLElement; fare: HTMLElement; list: HTMLElement; work: HTMLButtonElement };

export const createTubeBoard = ({ dialog, title, note, announcement, fare, list, work }: Elements, game: Game, { onGo, onWork, announce }: { onGo: (trip: Trip) => void; onWork: () => void; announce: () => string }) => {
  moveWithArrows(dialog);
  work.textContent = ASK_FOR_JOB;
  work.addEventListener("click", () => {
    dialog.close();
    onWork();
  });
  const makeRow = (trip: Trip) => {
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
    go.textContent = TUBE_WORDS.go(TUBE_FARE);
    go.setAttribute("aria-label", `${to.name}: ${TUBE_WORDS.go(TUBE_FARE)}`);
    go.disabled = game.money < TUBE_FARE;
    go.addEventListener("click", () => {
      dialog.close();
      onGo(trip);
    });
    row.append(go);
    return row;
  };
  return {
    isOpen: () => dialog.open,
    open: (from: StationId) => {
      title.textContent = `${STATIONS[from].name} station`;
      note.textContent = TUBE_WORDS.notes[from];
      announcement.textContent = announce();
      fare.textContent = TUBE_WORDS.fare(TUBE_FARE, game.money);
      list.replaceChildren(...tripsFrom(from).map(makeRow));
      // Camden has The Enterprise for that.
      work.hidden = !STATIONS[from].area;
      dialog.showModal();
      dialog.querySelector<HTMLElement>("button:not(:disabled)")?.focus();
    },
  };
};
