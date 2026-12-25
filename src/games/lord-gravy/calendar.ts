// It is always Sunday. Each roast moves time on to another one.

/** Sunday 18 December 2016. Months count from 0. */
const FIRST_SUNDAY = Date.UTC(2016, 11, 18);
const WEEK = 7 * 24 * 60 * 60 * 1000;
/** Now and then he sleeps through the next Sunday as well. */
const LIE_IN_CHANCE = 0.2;

/** The date, this many Sundays after the game began. */
export const sundayAfter = (sundays: number) => new Date(FIRST_SUNDAY + sundays * WEEK);

/** How many Sundays a roast takes: one, and occasionally two. */
export const sundaysToSleepOff = (random: () => number = Math.random) => (random() < LIE_IN_CHANCE ? 2 : 1);

// Always London's date, wherever the player is.
const format = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const showDate = (date: Date) => format.format(date).replace(",", "");
