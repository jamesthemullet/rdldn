import type { AstroCookies } from "astro";
import { expect, it } from "vitest";
import { isFlagOn } from "./featureFlags";

const withCookie = (value?: string) =>
  ({ get: (name: string) => (name === "flag_lordGravy" && value ? { value } : undefined) }) as Pick<AstroCookies, "get">;

it("is off until this browser switches it on", () => {
  expect(isFlagOn(withCookie(), "lordGravy")).toBe(false);
  expect(isFlagOn(withCookie("false"), "lordGravy")).toBe(false);
  expect(isFlagOn(withCookie("true"), "lordGravy")).toBe(true);
});
