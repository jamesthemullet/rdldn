// It is always Sunday. Each roast moves time on to another one.
import { eventOn } from "./events";

/** Sunday 18 December 2016. Months count from 0. */
const FIRST_SUNDAY = Date.UTC(2016, 11, 18);
const WEEK = 7 * 24 * 60 * 60 * 1000;
/** Now and then he sleeps through the next Sunday as well. */
const LIE_IN_CHANCE = 0.2;

/** The date, this many Sundays after the game began. */
export const sundayAfter = (sundays: number) => new Date(FIRST_SUNDAY + sundays * WEEK);

/** For testing: the Sunday nearest to a date like 2017-07-02, or null if it isn't one. */
export const sundaysUntil = (date: string | null): number | null => {
  const sundays = Math.round((Date.parse(date ?? "") - FIRST_SUNDAY) / WEEK);
  return Number.isNaN(sundays) ? null : sundays;
};

/** How many Sundays a roast takes: one, and occasionally two. He never sleeps through the whole of an event. */
export const sundaysToSleepOff = (sundays: number, random: () => number = Math.random) => {
  const [today, next, afterThat] = [0, 1, 2].map((ahead) => eventOn(sundayAfter(sundays + ahead)));
  const wouldMissIt = next !== null && next !== today && next !== afterThat;
  return random() < LIE_IN_CHANCE && !wouldMissIt ? 2 : 1;
};

/** June 2017, and the weeks before it. */
export const isSnapElection = (date: Date) => date.getTime() >= Date.UTC(2017, 4, 7) && date.getTime() <= Date.UTC(2017, 5, 18);

/** When everybody is going to be a different person this year. It's over by February. */
export const isResolutionSeason = (date: Date) => date.getUTCMonth() === 0;

/** The real ones turned up in December 2018. */
const BIKES_ARRIVE = Date.UTC(2018, 11, 16);
export const hasLimeBikes = (date: Date) => date.getTime() >= BIKES_ARRIVE;

/** Camden Council closed it on bank holiday Monday, 5 May 2025. It was a trial, but it has stayed. */
const HIGH_STREET_CLOSES = Date.UTC(2025, 4, 5);
export const isHighStreetClosed = (date: Date) => date.getTime() >= HIGH_STREET_CLOSES;

// Always London's date, wherever the player is.
const format = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const showDate = (date: Date) => format.format(date).replace(",", "");
