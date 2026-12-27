import { describe, expect, it } from "vitest";
import { BEANIE_PRICE, buyBeanie, swapBeanie } from "./beanie";
import { createGame, parseSave, toSave, type World } from "./sim";

const world: World = { start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };

describe("the hat stall", () => {
  it("sells him one hat, which he can take off and put back on", () => {
    const game = Object.assign(createGame(world), { money: BEANIE_PRICE * 2 });
    swapBeanie(game);
    expect(game.beanie).toBeNull();
    expect(buyBeanie(game)).toBe(true);
    expect(buyBeanie(game)).toBe(false);
    expect(game).toMatchObject({ money: BEANIE_PRICE, beanie: "on" });
    swapBeanie(game);
    expect(createGame(world, parseSave(JSON.stringify(toSave(game)))).beanie).toBe("off");
    swapBeanie(game);
    expect(createGame(world, parseSave(JSON.stringify(toSave(game)))).beanie).toBe("on");
  });

  it("doesn't do credit, or remember a hat that doesn't exist", () => {
    const game = Object.assign(createGame(world), { money: BEANIE_PRICE - 1 });
    expect(buyBeanie(game)).toBe(false);
    expect(game.beanie).toBeNull();
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5,"beanie":"fez"}')?.beanie).toBeNull();
  });
});
