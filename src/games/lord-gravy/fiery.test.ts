import { expect, it } from "vitest";
import { START } from "./camden";
import { isBoardedUp, PUBS } from "./pubs";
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
  const boarded = (eatenAt: string[]) => PUBS.filter((pub) => isBoardedUp(pub, eatenAt)).map(({ id }) => id);
  expect(boarded([])).toEqual([]);
  expect(boarded(PUBS.map(({ id }) => id))).toEqual(["york-albany", "cafe-kitty", "bar-and-block"]);
});
