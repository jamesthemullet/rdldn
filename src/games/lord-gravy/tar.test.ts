import { describe, expect, it } from "vitest";
import { ISLINGTON_STANDING } from "./kings-cross-people";
import { createGame, type Game, PLAYER_SPEED, step, type World } from "./sim";
import { createBoots, createRoller, isStained, MOST_PRINTS, percentOff, type Roller, roadState, rollerBlock, stepBoots, stepRoller, TAR_GANG, TAR_PUB, TAR_ROAD } from "./tar";

const frame = 1 / 60;
const world: World = { start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [{ x: 0, z: 0 }], interactables: [] };
const middle = { x: (TAR_ROAD.minX + TAR_ROAD.maxX) / 2, z: (TAR_ROAD.minZ + TAR_ROAD.maxZ) / 2 };
describe("getting his money back", () => {
  it("works it out to the penny", () => {
    expect(percentOff(14.5, 25)).toBe(3.63);
    expect(percentOff(14.5, 50)).toBe(7.25);
  });
});

describe("the steamroller", () => {
  const drive = (roller: Roller, game: Game, seconds: number) => Array.from({ length: seconds / frame }, () => {
    const hasStopped = stepRoller(roller, game, frame);
    return { x: roller.x, hasStopped };
  });
  const tarred = (at: { x: number; z: number }) => {
    const game = createGame(world);
    Object.assign(game, { eatenAt: [TAR_PUB] });
    Object.assign(game.player, at);
    return game;
  };

  it("has nothing to roll until he has eaten there", () => {
    const roller = createRoller();
    const { x } = roller;
    drive(roller, createGame(world), 5);
    expect(roller.x).toBe(x);
  });

  it("goes up and down the whole of the new road, and stays on it", () => {
    const places = drive(createRoller(), tarred({ x: 0, z: 0 }), 40).map(({ x }) => x).slice(300);
    expect(Math.min(...places)).toBeLessThan(TAR_ROAD.minX + 1.5);
    expect(Math.max(...places)).toBeGreaterThan(TAR_ROAD.maxX - 1.5);
    expect(Math.min(...places)).toBeGreaterThan(TAR_ROAD.minX);
    expect(Math.max(...places)).toBeLessThan(TAR_ROAD.maxX);
  });

  it("stops for him, says so once, and carries on when he moves", () => {
    const roller = createRoller();
    const game = tarred(middle);
    expect(drive(roller, game, 10).filter(({ hasStopped }) => hasStopped)).toHaveLength(1);
    const { w } = rollerBlock(roller);
    expect(roller.x - w / 2 - game.player.x).toBeGreaterThan(0.5);
    const { x } = roller;
    game.player.z = 66;
    drive(roller, game, 1);
    expect(roller.x).toBeLessThan(x);
  });
});

describe("the aftermath", () => {
  const ate = (...others: [string, number][]) => ({
    eatenAt: [TAR_PUB, ...others.map(([id]) => id)],
    stamps: { [TAR_PUB]: { sundays: 5 }, ...Object.fromEntries(others.map(([id, sundays]) => [id, { sundays }])) },
  });

  it("finishes the road, which dries by his next roast", () => {
    expect(roadState({ eatenAt: [], stamps: {} })).toBe("unlaid");
    expect(roadState(ate())).toBe("wet");
    expect(roadState(ate(["rotunda", 2]))).toBe("wet");
    expect(roadState(ate(["rotunda", 7]))).toBe("set");
    // From before there were stamps.
    expect(roadState({ eatenAt: [TAR_PUB], stamps: {} })).toBe("set");
  });

  it("stays down his front until he has a really good roast", () => {
    expect(isStained({ eatenAt: [], stamps: {} })).toBe(false);
    expect(isStained({ eatenAt: [TAR_PUB], stamps: {} })).toBe(false);
    expect(isStained(ate())).toBe(true);
    expect(isStained(ate(["devonshire", 2]))).toBe(true);
    expect(isStained(ate(["ganton-arms", 7]))).toBe(true);
    expect(isStained(ate(["ganton-arms", 7], ["devonshire", 9]))).toBe(false);
  });

  it("slows him down, then follows him down the road until it wears off", () => {
    const game = createGame(world);
    Object.assign(game, ate());
    Object.assign(game.player, middle);
    const boots = createBoots();
    expect(stepBoots(boots, game)).toBe(true);
    expect(stepBoots(boots, game)).toBe(false);
    const { x } = game.player;
    step(game, { x: 1, z: 0, use: false, ladle: false }, frame, world);
    expect(game.player.x - x).toBeLessThan(PLAYER_SPEED * frame * 0.6);
    for (let i = 0; i < 1000; i += 1) {
      game.player.x += 0.3;
      stepBoots(boots, game);
    }
    expect(game.isStuckInTar).toBe(false);
    expect(boots.stickyFor).toBe(0);
    expect(boots.prints.length).toBeGreaterThan(20);
    expect(boots.prints.length).toBeLessThanOrEqual(MOST_PRINTS);
  });

  it("doesn't stick to anything once it's dry", () => {
    const game = createGame(world);
    Object.assign(game, ate(["rotunda", 7]));
    Object.assign(game.player, middle);
    expect(stepBoots(createBoots(), game)).toBe(false);
    expect(game.isStuckInTar).toBe(false);
  });

  it("keeps the gang clear of anybody else standing about", () => {
    for (const at of TAR_GANG) for (const other of ISLINGTON_STANDING) expect(Math.hypot(at.x - other.x, at.z - other.z)).toBeGreaterThan(1);
  });
});
