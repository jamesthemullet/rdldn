import { describe, expect, it } from "vitest";
import { START } from "./camden";
import { BIKE_PRICE, BIKE_SECONDS, createGame, hireBike, hurtPlayer, type Input, step, type World } from "./sim";

const frame = 1 / 60;
const world: World = {
  start: START,
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const north: Input = { x: 0, z: -1, use: false, ladle: false };

describe("hiring a bike", () => {
  it("costs money, and he needs to have it", () => {
    const game = createGame(world);
    game.money = BIKE_PRICE;
    expect(hireBike(game)).toBe(true);
    expect(game).toMatchObject({ money: 0, bikeFor: BIKE_SECONDS });
    game.bikeFor = 0;
    expect(hireBike(game)).toBe(false);
    expect(game.bikeFor).toBe(0);
  });

  it("is a lot quicker than walking", () => {
    const [walking, riding] = [createGame(world), createGame(world)];
    hireBike(riding);
    for (let i = 0; i < 60; i += 1) for (const game of [walking, riding]) step(game, north, frame, world);
    expect(START.z - riding.player.z).toBeGreaterThan((START.z - walking.player.z) * 1.5);
  });

  it("gets dumped once, when the time runs out", () => {
    const game = createGame(world);
    hireBike(game);
    const events = Array.from({ length: (BIKE_SECONDS + 5) * 60 }, () => step(game, { ...north, z: 0 }, frame, world)).flat();
    expect(events).toEqual([{ type: "bikeDumped" }]);
  });

  it("ends when something knocks him off", () => {
    const game = createGame(world);
    hireBike(game);
    hurtPlayer(game, { x: 1, z: 22 }, "peas", world, () => 0.5);
    expect(game.bikeFor).toBe(0);
  });
});
