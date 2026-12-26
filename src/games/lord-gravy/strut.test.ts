import { describe, expect, it } from "vitest";
import { createAcross, createCrowd, createStanders, stepAcross, stepCrowd } from "./crowd";
import { createGame, parseSave, sellBoa, step, toSave, type World } from "./sim";
import { SOHO_INTERACTABLES, SOHO_SOLIDS } from "./soho";
import { OLD_COMPTON, SOHO_TOWN } from "./soho-people";
import { ANITA, FAR_END, STRUT_SECONDS, type StrutEvent, startStrut, stepStrut } from "./strut";

const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const world: World = {
  start: { x: ANITA.x, z: 258 },
  solids: SOHO_SOLIDS,
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [ANITA],
};

describe("the strut", () => {
  it.each([1, 2, 3, 4, 5])("can be done through the whole crowd, with time to spare (%i)", (seed) => {
    const random = seeded(seed);
    const game = createGame(world);
    const [streets, across] = [createCrowd(random, SOHO_TOWN), createAcross(random, OLD_COMPTON)];
    const strut = startStrut();
    const events: StrutEvent[] = [];
    while (!events.some((event) => event !== "turned")) {
      step(game, { x: strut.hasTurned ? -1 : 1, z: (258 - game.player.z) / 2, use: false, ladle: false }, dt, world, random);
      stepCrowd(streets, game, dt, random);
      stepAcross(across, game, dt, random);
      const event = stepStrut(strut, game, dt);
      if (event) events.push(event);
    }
    expect(events).toEqual(["turned", "done"]);
    expect(strut.left).toBeGreaterThan(3);
  });

  it("ends if he stops, but not before he has had a chance to start", () => {
    const strut = startStrut();
    const still = { player: { x: 90, z: 259, moving: false } };
    let seconds = 0;
    while (stepStrut(strut, still, dt) === null) seconds += dt;
    expect(seconds).toBeGreaterThan(2);
    expect(stepStrut(startStrut(), { player: { ...still.player, moving: true } }, dt)).toBeNull();
  });

  it("runs out of time, and won't let him turn round early", () => {
    const strut = startStrut();
    expect(stepStrut(strut, { player: { x: FAR_END - 1, z: 259, moving: true } }, dt)).toBeNull();
    expect(stepStrut(strut, { player: { ...ANITA, moving: true } }, dt)).toBeNull();
    expect(stepStrut(strut, { player: { x: 90, z: 259, moving: true } }, STRUT_SECONDS)).toBe("late");
  });

  it("lets him sell the boa once, after his lessons, and remembers it", () => {
    const game = createGame(world);
    const { money } = game;
    game.lessons = 1;
    sellBoa(game, 12);
    expect(game).toMatchObject({ money, hasSoldBoa: false });
    game.lessons = 2;
    sellBoa(game, 12);
    sellBoa(game, 12);
    expect(game).toMatchObject({ money: money + 12, hasSoldBoa: true });
    expect(parseSave(JSON.stringify(toSave(game)))?.hasSoldBoa).toBe(true);
  });

  it("remembers how far he has got with her", () => {
    const game = createGame(world);
    game.lessons = 2;
    expect(parseSave(JSON.stringify(toSave(game)))?.lessons).toBe(2);
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5}')?.lessons).toBe(0);
  });
});

it("puts Anita where he can see her, with nobody near but Keith", () => {
  const near = createStanders(SOHO_TOWN).filter(({ x, z }) => Math.hypot(x - ANITA.x, z - ANITA.z) < 4);
  expect(near).toHaveLength(2);
  for (const sign of SOHO_INTERACTABLES) expect(Math.hypot(sign.x - ANITA.x, sign.z - ANITA.z)).toBeGreaterThan(5);
});
