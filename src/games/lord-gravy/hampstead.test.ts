import { describe, expect, it } from "vitest";
import { HIGH_STREET, type Point, SOLIDS } from "./camden";
import { createAcross, createCrowd, stepAcross, stepCrowd } from "./crowd";
import { HOLE_QUESTIONS, SIGNS, WATCHING } from "./dialogue";
import { BT_TOWER, CATS, createWalk, HAMPSTEAD_SIGHTS, HAMPSTEAD_SOLIDS, POTATO_LINE, POTATO_SPEED, SOFA_REST, sitOnSofa, stepWalk, WATCHERS } from "./hampstead";
import { HAMPSTEAD_BEND, HAMPSTEAD_LOOKS, HAMPSTEAD_TOWN } from "./hampstead-people";
import { HAMPSTEAD_ROAD, isInside } from "./london";
import { PASSERS_BY } from "./people";
import { canWatch, MINUTES, PAY_A_MINUTE, startWatching, watchOn } from "./roadworks";
import { createGame, MAX_ENERGY, PEA_SIGHT, PLAYER_SPEED, parseSave, resolveCollisions, toSave, type World } from "./sim";
import { DISTRICTS, SOHO_CHARACTERS, SOHO_PEA_HOMES, SOHO_SOLIDS } from "./soho";
import { SOHO_TOWN } from "./soho-people";

const solids = [...SOLIDS, ...SOHO_SOLIDS];
const world: World = { start: { x: 3.8, z: 70 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

describe("the sights on the way to Soho", () => {
  it("have a BT Tower that towers over everything", () => {
    const tallest = Math.max(...DISTRICTS.flatMap(({ buildings }) => buildings.map(({ h }) => h)));
    expect(BT_TOWER.height).toBeGreaterThan(tallest * 3);
  });

  it("can all be stood at, are spread out, and have no peas near", () => {
    HAMPSTEAD_SIGHTS.forEach((sight, i) => {
      expect(gap(resolveCollisions(sight, 0.5, solids), sight), sight.id).toBeLessThan(0.01);
      expect(HAMPSTEAD_ROAD.some((patch) => isInside(sight, patch)), sight.id).toBe(true);
      expect(SOHO_CHARACTERS).toContain(sight);
      for (const other of HAMPSTEAD_SIGHTS.slice(i + 1)) expect(gap(sight, other)).toBeGreaterThan(14);
      for (const home of SOHO_PEA_HOMES) expect(gap(sight, home), sight.id).toBeGreaterThan(PEA_SIGHT);
    });
    for (const id of ["black-cats", "bt-tower"]) expect(id in SIGNS, id).toBe(true);
    expect(WATCHERS).toHaveLength(9);
  });

  it("are out of the way of the traffic, which only goes as far as the bend", () => {
    const kerb = HIGH_STREET.maxZ + 0.5;
    const things = [...HAMPSTEAD_SOLIDS, ...Array.from({ length: 105 }, (_, i) => ({ ...POTATO_LINE.at(i), w: 0.8, d: 0.8 }))];
    for (const { x, z, w } of things.filter((thing) => thing.x < 30)) expect(Math.abs(x) - w / 2, `${x}, ${z}`).toBeGreaterThan(kerb);
  });

  it("leave him room to walk past", () => {
    for (let z = 40; z < 145; z += 0.5) {
      const at = { x: -2.4, z };
      expect(gap(resolveCollisions(at, 0.5, solids), at), String(z)).toBeLessThan(0.01);
    }
    for (let along = 0; along <= POTATO_LINE.length; along += 0.5) {
      const at = POTATO_LINE.at(along);
      expect(gap(resolveCollisions(at, 0.6, solids), at), JSON.stringify(at)).toBeLessThan(0.01);
    }
  });
});

describe("the people on the way to Soho", () => {
  it("are all different, and there are fewer than in Camden or Soho", () => {
    const count = HAMPSTEAD_TOWN.people.length + HAMPSTEAD_BEND.people.length;
    expect(new Set(HAMPSTEAD_LOOKS.map((look) => JSON.stringify(look))).size).toBe(count);
    expect(count).toBeLessThan(Math.min(PASSERS_BY.length, SOHO_TOWN.people.length));
  });

  it("walk up and down without going through anything, or getting stuck", () => {
    let n = 5;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
    const game = createGame(world);
    Object.assign(game.player, { x: 0, z: -60 });
    const walkers = createCrowd(random, HAMPSTEAD_TOWN);
    const across = createAcross(random, HAMPSTEAD_BEND);
    const everyone = [...walkers, ...across];
    const seen = everyone.map(({ x, z }) => ({ from: { x, z }, furthest: 0 }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      stepAcross(across, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      everyone.forEach(({ x, z }, who) => {
        expect(gap(resolveCollisions({ x, z }, 0.3, solids), { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
        seen[who].furthest = Math.max(seen[who].furthest, gap(seen[who].from, { x, z }));
      });
    }
    for (const { furthest } of seen) expect(furthest).toBeGreaterThan(12);
  });
});

describe("the cats", () => {
  it("swipe at him once, and then sulk", () => {
    const walk = createWalk(() => 1);
    const game = createGame(world);
    Object.assign(game.player, { x: CATS[0].x + 1.5, z: CATS[0].z });
    const events = Array.from({ length: 600 }, () => stepWalk(walk, game, 1 / 60)).flat();
    expect(events).toEqual([{ type: "catSwipe" }]);
    expect(walk.swipe).toBeNull();
  });
});

describe("the sofa", () => {
  it("does him good once a week, and only if he's tired", () => {
    const game = createGame(world);
    expect(sitOnSofa(game)).toBe(false);
    game.energy = 1;
    expect(sitOnSofa(game)).toBe(true);
    expect(game.energy).toBe(1 + SOFA_REST);
    const again = createGame(world, parseSave(JSON.stringify(toSave(game))));
    expect(sitOnSofa(again)).toBe(false);
    again.sundays += 1;
    expect(sitOnSofa(again)).toBe(true);
  });
});

describe("the runaway roast potato", () => {
  /** Walks along the road at this speed until something happens to the potato. */
  const chase = (from: number, direction: 1 | -1, speed: number) => {
    const walk = createWalk(() => 0);
    const game = createGame(world);
    game.energy = 2;
    game.player.moving = true;
    const seen: string[] = [];
    let along = from;
    for (let t = 0; t < 30 && !seen.some((type) => type !== "potatoLoose"); t += 1 / 60) {
      along += direction * speed * (1 / 60);
      const { x, z, heading } = POTATO_LINE.at(along);
      Object.assign(game.player, { x, z, facing: direction === 1 ? heading : heading + Math.PI });
      seen.push(...stepWalk(walk, game, 1 / 60, () => 0).map(({ type }) => type).filter((type) => type !== "catSwipe"));
    }
    return { seen, game, walk };
  };

  it("can be caught if he keeps after it, whichever way he's going", () => {
    expect(POTATO_SPEED).toBeLessThan(PLAYER_SPEED);
    for (const [from, direction] of [[15, 1], [60, 1], [200, -1]] as const) {
      const { seen, game } = chase(from, direction, PLAYER_SPEED);
      expect(seen).toEqual(["potatoLoose", "potatoCaught"]);
      expect(game.energy).toBe(3);
    }
  });

  it("goes to a pigeon if he dawdles", () => {
    const { seen, game, walk } = chase(20, 1, 4.8);
    expect(seen).toEqual(["potatoLoose", "potatoStolen"]);
    expect(game.energy).toBe(2);
    expect(walk.waitFor).toBeGreaterThanOrEqual(90);
  });

  it("never turns up in Soho, or if he's standing about", () => {
    for (const player of [{ x: 100, z: 275, moving: true }, { x: 2.6, z: 80, moving: false }]) {
      const walk = createWalk(() => 0);
      const game = createGame(world);
      Object.assign(game.player, player);
      for (let i = 0; i < 1800; i += 1) stepWalk(walk, game, 1 / 60, () => 0);
      expect(walk.potato).toBeNull();
    }
  });

  it("never gives him more energy than he can hold", () => {
    const walk = createWalk(() => 0);
    const game = createGame(world);
    Object.assign(walk, { potato: { ...POTATO_LINE.at(25), along: 25, direction: 1, left: 5 } });
    expect(stepWalk(walk, game, 1 / 60)).toEqual([{ type: "potatoCaught" }]);
    expect(game.energy).toBe(MAX_ENERGY);
  });
});

describe("watching a man dig a hole", () => {
  it("pays by the minute, with two different questions and none straight away", () => {
    for (let seed = 0; seed < 40; seed += 1) {
      let n = seed;
      const watching = startWatching(HOLE_QUESTIONS.length, () => {
        n = (n * 7 + 3) % 40;
        return n / 40;
      });
      const minutes = Array.from({ length: MINUTES }, () => watchOn(watching));
      expect(minutes[0].type).toBe("quiet");
      expect(minutes.at(-1)?.type).toBe("knockingOff");
      const asked = minutes.flatMap((minute) => (minute.type === "question" ? [minute.question] : []));
      expect(new Set(asked).size).toBe(2);
      expect(watching.earned).toBe(MINUTES * PAY_A_MINUTE);
    }
    // Something to say in each of them.
    expect(WATCHING.length).toBeGreaterThanOrEqual(MINUTES - 1);
  });

  it("is once a week, and he can't get round that by leaving", () => {
    const game = createGame(world);
    expect(canWatch(game)).toBe(true);
    game.roadworksSunday = game.sundays;
    const again = createGame(world, parseSave(JSON.stringify(toSave(game))));
    expect(canWatch(again)).toBe(false);
    again.sundays += 1;
    expect(canWatch(again)).toBe(true);
  });
});
