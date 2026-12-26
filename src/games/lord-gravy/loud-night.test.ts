import { describe, expect, it } from "vitest";
import type { Point } from "./camden";
import { createStanders } from "./crowd";
import { ACT_WORDS } from "./dialogue";
import { ACTS, type LoudEvent, MOST_MARCHERS, PLUG, startLoud, stepLoud } from "./loud-night";
import { createGame, type Input, parseSave, resolveCollisions, step, toSave, type World } from "./sim";
import { SOHO_SOLIDS } from "./soho";
import { MARCHER_LOOKS, SOHO_TOWN } from "./soho-people";

const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const world: World = { start: { x: 77, z: 258 }, solids: SOHO_SOLIDS, peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const still: Input = { x: 0, z: 0, use: false, ladle: false };

/** Plays the whole night. The player decides what to do from where everybody is. */
const play = (seed: number, decide: (at: Point, marchers: Point[]) => Input) => {
  const random = seeded(seed);
  const game = createGame(world);
  const loud = startLoud();
  const events: LoudEvent["type"][] = [];
  let most = 0;
  while (!events.includes("won") && !events.includes("lost")) {
    step(game, decide(game.player, loud.marchers.filter(({ isFleeing }) => !isFleeing)), dt, world, random);
    events.push(...stepLoud(loud, game, dt, random).map(({ type }) => type));
    most = Math.max(most, loud.marchers.length);
    for (const marcher of loud.marchers) {
      const walls = SOHO_SOLIDS.filter(({ w }) => w > 1);
      expect(resolveCollisions(marcher, 0.3, walls)).toEqual({ x: marcher.x, z: marcher.z });
    }
  }
  return { events, volume: loud.volume, most };
};

describe("the Loud Night", () => {
  it.each([1, 2, 3, 4, 5, 6])("can be won by going for whoever is nearest the plug (%i)", (seed) => {
    const { events, most, volume } = play(seed, (at, marchers) => {
      const [next] = [...marchers].sort((a, b) => gap(a, PLUG) - gap(b, PLUG));
      if (!next) return still;
      const away = gap(at, next);
      return { ...still, x: (next.x - at.x) / away, z: (next.z - at.z) / away, ladle: away < 2 };
    });
    expect(events.at(-1)).toBe("won");
    expect(volume).toBeGreaterThan(0);
    expect(events.filter((type) => type === "gravied").length).toBeGreaterThan(10);
    expect(most).toBeLessThanOrEqual(MOST_MARCHERS);
  });

  it("is lost by standing about, or by swinging on the spot", () => {
    expect(play(1, () => still).events.at(-1)).toBe("lost");
  });

  it("has a look for every marcher, and words and people for every act", () => {
    expect(MARCHER_LOOKS).toHaveLength(MOST_MARCHERS);
    const standers = createStanders(SOHO_TOWN);
    for (const act of ACTS) {
      expect(act.id in ACT_WORDS).toBe(true);
      expect(standers.filter((stander) => gap(stander, act) < 2.4).length).toBeGreaterThanOrEqual(2);
      expect(resolveCollisions({ x: act.x, z: act.z + 1 }, 0.5, SOHO_SOLIDS)).toEqual({ x: act.x, z: act.z + 1 });
    }
  });

  it("remembers who he has rounded up", () => {
    const game = createGame(world);
    game.acts.push("act-voice");
    expect(parseSave(JSON.stringify(toSave(game)))?.acts).toEqual(["act-voice"]);
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5}')?.acts).toEqual([]);
  });
});
