// The announcer job at King's Cross: shout the right platform before the train goes, while the board keeps
// changing its mind. No page in here, so all of it can be tested.
import type { Game } from "./sim";

const ANNOUNCING_SECONDS = 45;
const PAY_PER_COMMUTER = 1;
/** Six platforms take longer to read, so they pay more. */
const PAY_WHEN_BUSY = 1.5;
export const GOOD_ANNOUNCING = 12;
/** In the order they turn up: four at first, and one more for each of his next two shifts. */
export const PLACES = ["Leeds", "York", "Hull", "Cambridge", "Skegness", "Edinburgh"] as const;
const FEWEST_PLACES = 4;
/** After this many shifts it doesn't get any harder. */
const HARDEST = 5;
/** How much quicker everything is by then. */
const QUICKER = 0.3;
export type Place = (typeof PLACES)[number];
/** How long somebody waits for an answer, at the start and by the end. */
const PATIENCE = [7, 4.5];
/** Seconds between changes to the board. */
const CHANGES_EVERY = [6, 3.5];
/** How hard it is, which goes up each time he does it. */
export const placesFor = (shifts: number): Place[] => PLACES.slice(0, FEWEST_PLACES + shifts);
export const payPerCommuter = (shifts: number) => (placesFor(shifts).length === PLACES.length ? PAY_WHEN_BUSY : PAY_PER_COMMUTER);
const hurryFor = (shifts: number) => 1 - QUICKER * (Math.min(shifts, HARDEST) / HARDEST);
/** Seconds of being glared at, so that shouting numbers at random doesn't pay. */
export const GLARED_AT = 2;

/** Once each Sunday. After that he's got no voice left. */
export const canAnnounce = ({ sundays, announcerSunday }: Pick<Game, "sundays" | "announcerSunday">) => announcerSunday !== sundays;

export type Announcing = {
  left: number;
  /** How many shifts he had already done. */
  shifts: number;
  /** Which place each platform is for, in order. */
  board: Place[];
  /** The two that have just swapped. */
  changed: Place[];
  changeIn: number;
  commuter: { place: Place; left: number; patience: number };
  /** How many have asked, which is how the words know that it's somebody new. */
  asked: number;
  glaredAtFor: number;
  sentRight: number;
  /** All of them end up in Peterborough. */
  sentWrong: number;
  missed: number;
};
export type AnnouncingEvent = "right" | "wrong" | "missed" | "changed" | "finished";

const pick = <T>(from: readonly T[], random: () => number) => from[Math.floor(random() * from.length)];
const between = ([slow, fast]: number[], { left, shifts }: Pick<Announcing, "left" | "shifts">) => (slow + (fast - slow) * (1 - left / ANNOUNCING_SECONDS)) * hurryFor(shifts);

const nextCommuter = (job: Announcing, random: () => number) => {
  const patience = between(PATIENCE, job);
  // Never the same place twice running, or it looks as if nothing has happened.
  job.commuter = { place: pick(job.board.filter((place) => place !== job.commuter.place), random), left: patience, patience };
  job.asked += 1;
};

export const startAnnouncing = (shifts = 0, random: () => number = Math.random): Announcing => {
  const patience = PATIENCE[0] * hurryFor(shifts);
  return {
    left: ANNOUNCING_SECONDS,
    shifts,
    board: placesFor(shifts),
    changed: [],
    changeIn: CHANGES_EVERY[0] * hurryFor(shifts),
    commuter: { place: pick(placesFor(shifts), random), left: patience, patience },
    asked: 1,
    glaredAtFor: 0,
    sentRight: 0,
    sentWrong: 0,
    missed: 0,
  };
};

export const earnedFrom = ({ sentRight, shifts }: Pick<Announcing, "sentRight" | "shifts">) => sentRight * payPerCommuter(shifts);

/** What counts is what the board says now, and not what it said when he looked. */
export const shoutPlatform = (job: Announcing, platform: number, random: () => number = Math.random): AnnouncingEvent | null => {
  if (job.left === 0 || job.glaredAtFor > 0) return null;
  const isRight = job.board[platform - 1] === job.commuter.place;
  if (isRight) job.sentRight += 1;
  else {
    job.sentWrong += 1;
    job.glaredAtFor = GLARED_AT;
  }
  nextCommuter(job, random);
  return isRight ? "right" : "wrong";
};

export const stepAnnouncing = (job: Announcing, dt: number, random: () => number = Math.random): AnnouncingEvent[] => {
  if (job.left === 0) return [];
  job.left = Math.max(0, job.left - dt);
  if (job.left === 0) return ["finished"];
  const events: AnnouncingEvent[] = [];
  job.changeIn -= dt;
  if (job.changeIn <= 0) {
    job.changeIn = between(CHANGES_EVERY, job);
    const first = pick(job.board, random);
    const second = pick(job.board.filter((place) => place !== first), random);
    job.board = job.board.map((place) => (place === first ? second : place === second ? first : place));
    job.changed = [first, second];
    events.push("changed");
  }
  if (job.glaredAtFor > 0) {
    // Nobody asks him anything while they're all glaring.
    job.glaredAtFor = Math.max(0, job.glaredAtFor - dt);
    return events;
  }
  job.commuter.left -= dt;
  if (job.commuter.left <= 0) {
    job.missed += 1;
    nextCommuter(job, random);
    events.push("missed");
  }
  return events;
};
