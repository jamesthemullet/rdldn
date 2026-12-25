// What time of year it is, going by the calendar and not by where he is.
export type Season = "winter" | "spring" | "summer" | "autumn";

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

export const seasonOf = (date: Date): Season => BY_MONTH[date.getUTCMonth()];
