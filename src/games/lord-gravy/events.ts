// Things that happen on certain dates, and what they put on the streets while they last.
import type { Block, Interactable } from "./camden";

export type EventId = "christmas" | "mothers-day" | "easter";

const DAY = 24 * 60 * 60 * 1000;

/** Easter Sunday, worked out from the moon by the usual sum (the "anonymous Gregorian" one). */
export const easterSunday = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return new Date(Date.UTC(year, Math.floor(f / 31) - 1, (f % 31) + 1));
};

const isDaysBeforeEaster = (date: Date, days: number) =>
  date.getTime() === easterSunday(date.getUTCFullYear()).getTime() - days * DAY;

const EVENTS: { id: EventId; isOn: (date: Date) => boolean }[] = [
  {
    id: "christmas",
    isOn: (date) => date.getUTCMonth() === 11 && date.getUTCDate() >= 10 && date.getUTCDate() <= 25,
  },
  // The British one, which is always three weeks before Easter.
  { id: "mothers-day", isOn: (date) => isDaysBeforeEaster(date, 21) },
  { id: "easter", isOn: (date) => isDaysBeforeEaster(date, 0) },
];

export const eventOn = (date: Date): EventId | null => EVENTS.find(({ isOn }) => isOn(date))?.id ?? null;

// One spot either side of where he starts, so nobody misses them.
const LEFT = { x: -9.5, z: 21.5 };
const RIGHT = { x: 9.5, z: 21.5 };
export const CHRISTMAS_TREE = { ...LEFT, w: 1.6, d: 1.6 };
export const WINE_STALL = { ...RIGHT, w: 2.4, d: 1.4 };
export const FLOWER_STALL = { ...RIGHT, w: 2.4, d: 1.4 };
export const EGG_SIGN = { ...LEFT, w: 1.6, d: 0.5 };

const inFrontOf = ({ x, z }: Block) => ({ x, z: z + 1.6 });

/** Extra things to bump into and talk to. */
export const EVENT_PLACES: Record<EventId, { solids: Block[]; interactables: Interactable[] }> = {
  christmas: {
    solids: [CHRISTMAS_TREE, WINE_STALL],
    interactables: [
      { id: "tree", ...inFrontOf(CHRISTMAS_TREE), label: "The Christmas tree", verb: "Look" },
      { id: "wine", ...inFrontOf(WINE_STALL), label: "Mulled wine", verb: "Look" },
    ],
  },
  "mothers-day": {
    solids: [FLOWER_STALL],
    interactables: [{ id: "flowers", ...inFrontOf(FLOWER_STALL), label: "Flowers", verb: "Look" }],
  },
  easter: {
    solids: [EGG_SIGN],
    interactables: [{ id: "egg-hunt", ...inFrontOf(EGG_SIGN), label: "Easter egg hunt", verb: "Read" }],
  },
};
