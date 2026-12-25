// What time of year it is, going by the calendar and not by where he is.
export type Season = "snow" | "winter" | "spring" | "summer" | "autumn";

const BY_MONTH: Season[] = [
  "winter",
  "winter",
  "spring",
  "spring",
  "spring",
  "summer",
  "summer",
  "summer",
  "autumn",
  "autumn",
  "autumn",
  "winter",
];

/** London gets about one snowy Sunday a year, if that. After the first, these are roughly when it really did. */
const SNOWY_SUNDAYS = ["2016-12-18", "2018-03-04", "2019-02-03", "2021-01-24", "2022-12-11"];

export const seasonOf = (date: Date): Season =>
  SNOWY_SUNDAYS.includes(date.toISOString().slice(0, 10)) ? "snow" : BY_MONTH[date.getUTCMonth()];
