import { describe, expect, it } from "vitest";
import { sleepOnBench } from "./bench";
import { createGame, MAX_ENERGY, type World } from "./sim";
import { buySnack, SNACKS } from "./snacks";

const world: World = {
  start: { x: 0, z: 0 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const gameWith = (energy: number, money: number) => Object.assign(createGame(world), { energy, money });

describe("sleeping on the bench", () => {
  it("moves time on by one Sunday", () => {
    const game = gameWith(4, 10);
    sleepOnBench(game);
    expect(game.sundays).toBe(1);
  });

  it("gets a skint, battered player as far as some chips", () => {
    const game = gameWith(1, 0);
    expect(sleepOnBench(game)).toBe(3);
    expect(game).toMatchObject({ energy: 3, money: 3 });
    expect(buySnack(game, SNACKS[0])).toBe(true);
  });

  it("never takes anything away", () => {
    const game = gameWith(MAX_ENERGY, 40);
    expect(sleepOnBench(game)).toBe(0);
    expect(game).toMatchObject({ energy: MAX_ENERGY, money: 40 });
  });

  it("isn't a way to get rich", () => {
    const game = gameWith(1, 1);
    for (let nights = 0; nights < 20; nights += 1) sleepOnBench(game);
    expect(game).toMatchObject({ energy: 3, money: 3, sundays: 20 });
  });
});
