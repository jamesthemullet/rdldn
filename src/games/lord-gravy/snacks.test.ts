import { describe, expect, it } from "vitest";
import { createGame, type Input, MAX_ENERGY, step, type World } from "./sim";
import { buySnack, isTooFullFor, SNACKS } from "./snacks";

const world: World = {
  start: { x: 0, z: 0 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const [chips, wrap, wine, falafel] = SNACKS;
const gameWith = (energy: number, money = 10) => Object.assign(createGame(world), { energy, money });
const north: Input = { x: 0, z: -1, use: false, ladle: false };
const walk = (game: ReturnType<typeof gameWith>, seconds: number) => {
  let widest = 0;
  for (let i = 0; i < seconds * 60; i += 1) {
    step(game, north, 1 / 60, world);
    widest = Math.max(widest, Math.abs(game.player.x));
  }
  return widest;
};

describe("snacks", () => {
  it("restores a little energy for a little money", () => {
    const game = gameWith(2);
    expect(buySnack(game, chips)).toBe(true);
    expect(game).toMatchObject({ energy: 3, money: 7 });
    expect(buySnack(game, wrap)).toBe(true);
    expect(game).toMatchObject({ energy: 6, money: 1 });
  });

  it("never fills him past full, or sells him food he has no room for", () => {
    const game = gameWith(MAX_ENERGY - 1);
    buySnack(game, wrap);
    expect(game.energy).toBe(MAX_ENERGY);
    expect(isTooFullFor(game, chips)).toBe(true);
    expect(buySnack(game, chips)).toBe(false);
    expect(game.money).toBe(4);
  });

  it("isn't free", () => {
    const game = gameWith(2, 1);
    expect(buySnack(game, chips)).toBe(false);
    expect(game).toMatchObject({ energy: 2, money: 1 });
  });

  it("never does as much good as a roast", () => {
    for (const { energy } of SNACKS) expect(energy).toBeLessThan(MAX_ENERGY);
  });

  it("doesn't move time on", () => {
    const game = gameWith(2);
    buySnack(game, chips);
    expect(game.sundays).toBe(0);
  });
});

describe("mulled wine", () => {
  it("warms him up and goes to his legs", () => {
    const game = gameWith(3);
    expect(buySnack(game, wine)).toBe(true);
    expect(game).toMatchObject({ energy: 4, money: 5 });
    expect(walk(game, 5)).toBeGreaterThan(0.5);
  });
});

describe("the falafel", () => {
  it("costs him energy, but never his last bit", () => {
    const game = gameWith(2);
    buySnack(game, falafel);
    expect(game.energy).toBe(1);
    buySnack(game, falafel);
    expect(game.energy).toBe(1);
  });

  it("makes him walk wonkily until it wears off", () => {
    const well = gameWith(4);
    expect(walk(well, 8)).toBeCloseTo(0);
    const ill = gameWith(4);
    buySnack(ill, falafel);
    expect(walk(ill, falafel.queasy ?? 0)).toBeGreaterThan(0.5);
    expect(ill.queasyFor).toBeLessThan(0.1);
    // Wonky, but still roughly where he was going.
    expect(ill.player.z).toBeLessThan(-35);
  });
});
