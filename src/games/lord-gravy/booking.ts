// Pubs where he can't just turn up. Blacklock always has a table, but not for weeks. The Devonshire
// puts its tables online on a Thursday morning, and they have all gone in a quarter of an hour.
import { PUBS, type Pub } from "./pubs";
import { hasHadRoast, isBookedUp, type Quest } from "./quest";
import { isLetIn, reputationOf } from "./reputation";
import type { Game } from "./sim";

const sundaysAheadFor = (id: string) => PUBS.find((pub) => pub.id === id)?.booksAhead;
/** The one with the scramble. */
export const ONLINE_ONLY = "devonshire";
export const needsBooking = (id: string) => sundaysAheadFor(id) !== undefined;

export const book = (game: Pick<Game, "bookings" | "sundays">, id: string) => {
  game.bookings[id] = game.sundays + (sundaysAheadFor(id) ?? 0);
};
/** How long until his table, or null if he hasn't got one. */
export const sundaysToWait = ({ bookings, sundays }: Pick<Game, "bookings" | "sundays">, id: string) =>
  id in bookings ? Math.max(0, bookings[id] - sundays) : null;

const byId = (id: string) => PUBS.find((pub) => pub.id === id);
/** Anywhere with a roast at this price has a cloakroom. */
const POSH = 40;
/** Made up for the game, like needs. */
export const noShowFee = (id: string) => ((byId(id)?.roast?.price ?? 0) >= POSH ? 50 : 20);
type Diary = Pick<Game, "bookings" | "sundays">;
/** Where he is meant to be eating today. */
export const tablesToday = ({ bookings, sundays }: Diary) => Object.keys(bookings).filter((id) => bookings[id] === sundays);
/** Where he was meant to have eaten, before he went and had something else. */
export const missedTables = ({ bookings, sundays }: Diary) => Object.keys(bookings).filter((id) => bookings[id] < sundays);
/** Whether he has another table before this one. */
export const hasSoonerTable = ({ bookings }: Diary, id: string) => Object.values(bookings).some((sunday) => sunday < bookings[id]);
export const cancelTable = ({ bookings }: Pick<Game, "bookings">, id: string) => {
  delete bookings[id];
};
/** They'll take whatever he has got. Returns how much that was. */
export const chargeNoShow = (game: Pick<Game, "bookings" | "money">, id: string) => {
  const paid = Math.min(noShowFee(id), game.money);
  game.money -= paid;
  cancelTable(game, id);
  return paid;
};

/** When there isn't another roast left in London, he can sit and wait, so that he never gets stuck. */
export const hasNowhereElse = (game: Pick<Game, "eatenAt" | "stamps" | "debatesWon">, quest: Quest) => {
  const reputation = reputationOf(game, quest);
  const canEatAt = (pub: Pub) =>
    pub.roast && !pub.isUndercover && !needsBooking(pub.id) && !isBookedUp(quest, pub.id) && !hasHadRoast(quest, game.eatenAt, pub.id) && isLetIn(pub, reputation);
  return !PUBS.some(canEatAt);
};

/** A second here is a minute on the clock, which starts at 10:29. */
export const TIMES = ["12:00", "12:45", "1:30", "2:15", "3:00", "3:45", "4:30", "5:15"];
const LOADING = 0.7;
/** Putting in all his details, with gravy on his thumbs. */
const SUBMITTING = 2.5;
/** How long a table lasts on average, and the longest that any of them does. */
const LASTS = 1.6;
const LONGEST = 14;

export type Release = {
  clock: number;
  /** Always a few minutes late. */
  opensAt: number;
  goneAt: number[];
  /** What the page showed when he last loaded it, which may not be true any more. */
  page: "closed" | number[];
  /** What he is waiting for, and how much longer. A table is its place in TIMES. */
  busy: { left: number; table: number | null } | null;
  /** Whether his last try was too late. */
  isTooLate: boolean;
  isBooked: boolean;
};
export const startRelease = (random: () => number = Math.random): Release => {
  const opensAt = 2 + random() * 4;
  return {
    clock: 0,
    opensAt,
    goneAt: TIMES.map(() => opensAt + Math.min(LONGEST, -Math.log(1 - random()) * LASTS)),
    page: "closed",
    busy: null,
    isTooLate: false,
    isBooked: false,
  };
};
const isLeft = ({ clock, opensAt, goneAt }: Release, table: number) => clock >= opensAt && clock < goneAt[table];
const load = (release: Release) => {
  if (release.clock >= release.opensAt) release.page = TIMES.flatMap((_, table) => (isLeft(release, table) ? [table] : []));
};

export const reload = (release: Release) => {
  if (release.busy || release.isBooked) return;
  release.isTooLate = false;
  release.busy = { left: LOADING, table: null };
};
export const pickTable = (release: Release, table: number) => {
  if (release.busy || release.isBooked) return;
  release.isTooLate = false;
  release.busy = { left: SUBMITTING, table };
};
export const stepRelease = (release: Release, dt: number) => {
  release.clock += dt;
  const { busy } = release;
  if (!busy) return;
  busy.left -= dt;
  if (busy.left > 0) return;
  release.busy = null;
  if (busy.table !== null) {
    release.isBooked = isLeft(release, busy.table);
    release.isTooLate = !release.isBooked;
  }
  load(release);
};
export const isSoldOut = ({ page, busy }: Release) => !busy && page !== "closed" && page.length === 0;
