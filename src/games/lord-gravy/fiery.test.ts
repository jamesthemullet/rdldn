import { expect, it } from "vitest";
import { sundaysUntil } from "./calendar";
import { START } from "./camden";
import { canRevisit, EVERY_ROAST, isBoardedUp, newFront, PUBS } from "./pubs";
import { createGame, FIERY_SECONDS, type Input, sellGranules, step, type World } from "./sim";

const world: World = { start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const north: Input = { x: 0, z: -1, use: false, ladle: false };

it("runs faster on jerk gravy, until it wears off", () => {
  const [plain, fiery] = [createGame(world), createGame(world)];
  fiery.fieryFor = FIERY_SECONDS;
  for (let i = 0; i < 60; i += 1) for (const game of [plain, fiery]) step(game, north, 1 / 60, world);
  expect(START.z - fiery.player.z).toBeGreaterThan((START.z - plain.player.z) * 1.2);
  for (let i = 0; i < FIERY_SECONDS * 60; i += 1) step(fiery, north, 1 / 60, world);
  expect(fiery.fieryFor).toBe(0);
});

it("sells every helping of granules at once", () => {
  const game = createGame(world);
  Object.assign(game, { granules: 4, money: 1 });
  expect(sellGranules(game, 2)).toBe(8);
  expect(game).toMatchObject({ granules: 0, money: 9 });
});

it("only boards up a closed pub once he has eaten there", () => {
  const boarded = (eatenAt: string[], sundays = 5) => PUBS.filter((pub) => isBoardedUp(pub, { eatenAt, sundays })).map(({ id }) => id);
  expect(boarded([])).toEqual([]);
  expect(boarded(PUBS.map(({ id }) => id))).toEqual(["york-albany", "cafe-kitty", "oxford"]);
  // The Parakeet has moved in.
  expect(boarded(["oxford"], sundaysUntil("2024-01-21") ?? 0)).toEqual([]);
  expect(boarded(["oxford", "parakeet"], 430)).toEqual([]);
  expect(boarded(EVERY_ROAST.map(({ id }) => id))).toEqual(["york-albany", "cafe-kitty", "bar-and-block"]);
});

it("turns The Oxford into The Parakeet in 2024, once he has been, and never back", () => {
  const front = (date: string, ...eatenAt: string[]) => newFront("oxford", { eatenAt, sundays: sundaysUntil(date) ?? 0 })?.sign;
  expect(front("2023-12-31", "oxford")).toBeUndefined();
  expect(front("2024-01-21")).toBeUndefined();
  expect(front("2024-01-21", "oxford")).toBe("The Parakeet");
  expect(front("2024-02-04", "oxford", "parakeet")).toBe("The Parakeet");
  // Bar & Block kept its name.
  expect(newFront("bar-and-block", { eatenAt: ["bar-and-block"], sundays: 430 })).toBeUndefined();
});

it("has him back at Bar & Block once, from 2025, if he has been before", () => {
  const pub = PUBS.find(({ id }) => id === "bar-and-block");
  if (!pub) throw new Error("no pub");
  const canGoBack = (date: string, ...eatenAt: string[]) => canRevisit(pub, { eatenAt, sundays: sundaysUntil(date) ?? 0 });
  expect(canGoBack("2024-12-29", "bar-and-block")).toBe(false);
  expect(canGoBack("2025-01-05", "bar-and-block")).toBe(true);
  expect(canGoBack("2025-01-05")).toBe(false);
  expect(canGoBack("2025-01-05", "bar-and-block", "bar-and-block-2025")).toBe(false);
});
