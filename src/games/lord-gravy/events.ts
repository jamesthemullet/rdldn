// Things that happen on certain dates, and what they put on the streets while they last.
import type { Block, Interactable } from "./camden";

export type EventId = "christmas";
type DatedEvent = {
  id: EventId;
  /** Month and day, both included. */
  from: string;
  to: string;
  /** Leave this out for anything that comes round every year. */
  year?: number;
};
const EVENTS: DatedEvent[] = [{ id: "christmas", from: "12-10", to: "12-25" }];

export const eventOn = (date: Date): EventId | null => {
  const [year, month, day] = date.toISOString().slice(0, 10).split("-");
  const today = `${month}-${day}`;
  const event = EVENTS.find(
    ({ from, to, year: only }) => today >= from && today <= to && (only === undefined || only === Number(year))
  );
  return event?.id ?? null;
};

export const CHRISTMAS_TREE = { x: -9.5, z: 21.5, w: 1.6, d: 1.6 };
export const WINE_STALL = { x: 9.5, z: 21.5, w: 2.4, d: 1.4 };

/** Extra things to bump into and talk to. */
export const EVENT_PLACES: Record<EventId, { solids: Block[]; interactables: Interactable[] }> = {
  christmas: {
    solids: [CHRISTMAS_TREE, WINE_STALL],
    interactables: [
      { id: "tree", x: CHRISTMAS_TREE.x, z: CHRISTMAS_TREE.z + 1.6, label: "The Christmas tree", verb: "Look" },
      { id: "wine", x: WINE_STALL.x, z: WINE_STALL.z + 1.6, label: "Mulled wine", verb: "Look" },
    ],
  },
};
