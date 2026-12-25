import { describe, expect, it } from "vitest";
import { TATTOO_WORDS } from "./dialogue";
import { createGame, parseSave, toSave, type World } from "./sim";
import { getTattoo, TATTOOS } from "./tattoos";

const world: World = {
  start: { x: 0, z: 0 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const gameWith = (money: number) => Object.assign(createGame(world), { money });

describe("tattoos", () => {
  it("has something to say about each of them", () => {
    for (const { id } of TATTOOS) expect(TATTOO_WORDS[id]).toBeDefined();
  });

  it("lets him have both, once each", () => {
    const game = gameWith(50);
    expect(getTattoo(game, "chicken")).toBe(true);
    expect(getTattoo(game, "chicken")).toBe(false);
    expect(getTattoo(game, "gravy-boat")).toBe(true);
    expect(game).toMatchObject({ money: 30, tattoos: ["chicken", "gravy-boat"] });
  });

  it("doesn't do them on credit", () => {
    const game = gameWith(7);
    expect(getTattoo(game, "chicken")).toBe(false);
    expect(game).toMatchObject({ money: 7, tattoos: [] });
  });

  it("is permanent", () => {
    const game = gameWith(50);
    getTattoo(game, "chicken");
    expect(createGame(world, parseSave(JSON.stringify(toSave(game)))).tattoos).toEqual(["chicken"]);
  });

  it("leaves saves from before the shop opened without any", () => {
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5}')?.tattoos).toEqual([]);
  });
});
