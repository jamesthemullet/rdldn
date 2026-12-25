// Things that happen on certain dates, and what they put on the streets while they last.
import type { Block, Interactable } from "./camden";

export type EventId = "christmas" | "mothers-day" | "easter" | "halloween" | "bonfire-night";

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

/** Whether it falls in the week starting this many days after 1 November. */
const isInWeekFrom = (date: Date, days: number) => {
  const gap = (date.getTime() - Date.UTC(date.getUTCFullYear(), 10, 1)) / DAY;
  return gap >= days && gap < days + 7;
};

const EVENTS: { id: EventId; isOn: (date: Date) => boolean }[] = [
  {
    id: "christmas",
    isOn: (date) => date.getUTCMonth() === 11 && date.getUTCDate() >= 10 && date.getUTCDate() <= 25,
  },
  // The British one, which is always three weeks before Easter.
  { id: "mothers-day", isOn: (date) => isDaysBeforeEaster(date, 21) },
  { id: "easter", isOn: (date) => isDaysBeforeEaster(date, 0) },
  // The last Sunday in October and the first in November, so there is always one of each.
  { id: "halloween", isOn: (date) => isInWeekFrom(date, -7) },
  { id: "bonfire-night", isOn: (date) => isInWeekFrom(date, 0) },
];

export const eventOn = (date: Date): EventId | null => EVENTS.find(({ isOn }) => isOn(date))?.id ?? null;

// One spot either side of where he starts, so nobody misses them.
const LEFT = { x: -9.5, z: 21.5 };
const RIGHT = { x: 9.5, z: 21.5 };
export const CHRISTMAS_TREE = { ...LEFT, w: 1.6, d: 1.6 };
export const WINE_STALL = { ...RIGHT, w: 2.4, d: 1.4 };
export const FLOWER_STALL = { ...RIGHT, w: 2.4, d: 1.4 };
export const GOTHS = { ...LEFT, w: 2, d: 0.8 };
export const BIG_PUMPKIN = { ...RIGHT, w: 2, d: 2 };
/** Two gangs of trick-or-treaters, each waiting by a door. */
export const KIDS = [
  { x: -15.6, z: 16.9, w: 2, d: 0.9 },
  { x: 7.8, z: 32.9, w: 2, d: 0.9 },
];
export const BONFIRE = { ...LEFT, w: 1.8, d: 1.8 };
export const GUY = { ...RIGHT, w: 2, d: 1.2 };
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
  halloween: {
    solids: [GOTHS, BIG_PUMPKIN, ...KIDS],
    interactables: [
      { id: "goths", ...inFrontOf(GOTHS), label: "Two goths", verb: "Talk" },
      { id: "pumpkin", ...inFrontOf(BIG_PUMPKIN), label: "An enormous pumpkin", verb: "Look" },
    ],
  },
  "bonfire-night": {
    solids: [BONFIRE, GUY],
    interactables: [
      { id: "bonfire", ...inFrontOf(BONFIRE), label: "A bonfire", verb: "Look" },
      { id: "guy", ...inFrontOf(GUY), label: "Penny for the Guy", verb: "Look" },
    ],
  },
};
