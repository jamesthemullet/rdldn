import type { AstroCookies } from "astro";

type FlagDefinition = { label: string; description: string; defaultValue: boolean };

export const FLAG_DEFINITIONS = {
  lordGravy: {
    label: "The Adventures of Lord Gravy",
    description: "Lets this browser play the unfinished game at /games/lord-gravy.",
    defaultValue: false,
  },
} satisfies Record<string, FlagDefinition>;

type FlagKey = keyof typeof FLAG_DEFINITIONS;
export const FLAG_KEYS = Object.keys(FLAG_DEFINITIONS) as FlagKey[];

/** Whether this browser has the flag switched on, going by the cookie that /flags sets. */
export const isFlagOn = (cookies: Pick<AstroCookies, "get">, key: FlagKey): boolean => {
  const cookie = cookies.get(`flag_${key}`);
  return cookie ? cookie.value === "true" : FLAG_DEFINITIONS[key].defaultValue;
};
