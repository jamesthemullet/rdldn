import { describe, expect, it } from "vitest";
import { INTERACTABLES, SOLIDS } from "./camden";
import { disguisedEgg, EGGS, HUNT_PRIZE, REAL_EGGS, stepEggs } from "./eggs";
import { EVENT_PLACES } from "./events";
import { createGame, MAX_ENERGY, parseSave, resolveCollisions, toSave, type World } from "./sim";

const world: World = {
  start: { x: 0, z: 22 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [{ x: 5, z: 5 }],
  interactables: [],
};
const real = EGGS.map((_, i) => i).filter((i) => i !== disguisedEgg({ sundays: 0 }));
const fake = disguisedEgg({ sundays: 0 });
const visit = (game: ReturnType<typeof createGame>, egg: number) => {
  Object.assign(game.player, EGGS[egg]);
  return stepEggs(game, world, () => 0);
};

describe("the Easter egg hunt", () => {
  it.each(EGGS)("hides an egg he can reach at $x, $z, away from anything to talk to", (egg) => {
    expect(resolveCollisions(egg, 0.5, [...SOLIDS, ...EVENT_PLACES.easter.solids])).toEqual(egg);
    for (const { x, z } of INTERACTABLES) expect(Math.hypot(x - egg.x, z - egg.z)).toBeGreaterThan(2.4);
  });

  it("feeds him an egg once", () => {
    const game = createGame(world);
    game.energy = 2;
    expect(visit(game, real[0])).toEqual([{ type: "egg", found: 1 }]);
    expect(visit(game, real[0])).toEqual([]);
    expect(game.energy).toBe(3);
  });

  it("pays out for all the real ones, without needing the pea", () => {
    const game = createGame(world);
    const { money } = game;
    const events = real.flatMap((egg) => visit(game, egg));
    expect(events).toHaveLength(REAL_EGGS);
    expect(events.at(-1)).toEqual({ type: "allEggs" });
    expect(game.money).toBe(money + HUNT_PRIZE);
  });

  it("has a pea in disguise, which hurts and doesn't count", () => {
    const game = createGame(world);
    expect(visit(game, fake).map(({ type }) => type)).toEqual(["peaEgg", "hurt"]);
    expect(game.energy).toBe(MAX_ENERGY - 1);
    game.player.safe = 0;
    expect(visit(game, fake)).toEqual([]);
  });

  it("lets him squash the pea if he spots it", () => {
    const game = createGame(world);
    game.player.swing = 0.1;
    expect(visit(game, fake).map(({ type }) => type)).toEqual(["peaSquashed"]);
    expect(game).toMatchObject({ energy: MAX_ENERGY, peasSquashed: 1 });
  });

  it("remembers which are gone, and older saves have found none", () => {
    const game = createGame(world);
    visit(game, real[0]);
    expect(createGame(world, parseSave(JSON.stringify(toSave(game)))).eggs).toEqual([real[0]]);
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5}')?.eggs).toEqual([]);
  });
});
