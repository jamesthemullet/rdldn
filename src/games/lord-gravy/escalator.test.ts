import { describe, expect, it } from "vitest";
import { BOTTOM, type Duty, type DutyEvent, GOOD_DUTY, MOST, type Rider, SIDE, startDuty, stepDuty, TOP, TUT_FINE } from "./escalator";
import { COMMUTER_LOOKS, TOURIST_LOOKS } from "./people";
import type { Input } from "./sim";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const rider = (changes: Partial<Rider>): Rider => ({ kind: "tourist", slot: 0, side: -1, x: -SIDE, z: 0, pays: true, stuckFor: 0, ...changes });
/** Nobody else gets on. */
const quiet = (riders: Rider[], player: Partial<Duty["player"]> = {}): Duty => {
  const duty = startDuty();
  return { ...duty, riders, nextIn: { tourist: 99, commuter: 99 }, player: { ...duty.player, ...player } };
};
const run = (duty: Duty, seconds: number, input: Partial<Input> = {}) =>
  Array.from({ length: Math.round(seconds / dt) }, () => stepDuty(duty, { ...still, ...input }, dt)).flat();

/** Plays a whole shift, doing whatever it's told each frame. */
const play = (seed: number, think: (duty: Duty) => Partial<Input>) => {
  const duty = startDuty();
  const random = seeded(seed);
  const events: DutyEvent[] = [];
  while (duty.left > 0) events.push(...stepDuty(duty, { ...still, ...think(duty) }, dt, random));
  return { duty, events };
};
/** Goes to the nearest person who is on the wrong side, and only swings when it's them who'd be told. */
const goodPlayer = ({ player, riders }: Duty): Partial<Input> => {
  const away = ({ x, z }: Rider) => Math.hypot(x - player.x, z - player.z);
  const tourists = riders.filter(({ kind }) => kind === "tourist").sort((a, b) => away(a) - away(b));
  const wrong = tourists.find(({ side }) => side === -1);
  if (!wrong) return { x: 1 };
  if (tourists[0] === wrong && away(wrong) < 2) return { ladle: true };
  return { x: Math.sign(-0.2 - player.x) * 0.5, z: Math.sign(wrong.z - player.z) };
};
const SEEDS = [11, 222, 3333, 44444, 555555];

describe("telling people where to stand", () => {
  it("pays for moving somebody to the right, but only once", () => {
    const duty = quiet([rider({ z: 0 })], { x: 0, z: 0 });
    expect(run(duty, dt, { ladle: true })).toEqual(["told"]);
    expect(duty.earned).toBe(1);
    run(duty, 1);
    expect(duty.riders[0].x).toBeCloseTo(SIDE);
    expect(run(duty, dt, { ladle: true })).toEqual(["confused"]);
    run(duty, 1);
    expect(duty.riders[0].x).toBeCloseTo(-SIDE);
    expect(run(duty, dt, { ladle: true })).toEqual(["told"]);
    expect(duty.earned).toBe(1);
  });

  it("does nothing if nobody is near", () => {
    expect(run(quiet([rider({ z: -6 })], { z: 4 }), dt, { ladle: true })).toEqual([]);
  });
});

describe("the commuters", () => {
  it("go straight up a clear escalator", () => {
    const duty = quiet([rider({ kind: "commuter", z: BOTTOM }), rider({ side: 1, x: SIDE, z: 2 })], { x: SIDE });
    expect(run(duty, 5)).toEqual([]);
    expect(duty.riders.some(({ kind }) => kind === "commuter")).toBe(false);
  });

  it("barge past anybody in the way, and he pays for it", () => {
    const duty = quiet([rider({ kind: "commuter", z: 4 }), rider({ z: 2 })], { x: SIDE });
    duty.earned = 5;
    expect(run(duty, 4)).toEqual(["tut"]);
    expect(duty.earned).toBe(5 - TUT_FINE);
    expect(duty.riders.find(({ kind }) => kind === "tourist")).toMatchObject({ side: 1, pays: false });
  });

  it("barge past him as well, but he never owes them money", () => {
    const duty = quiet([rider({ kind: "commuter", z: 4 })], { x: -SIDE, z: 2 });
    expect(run(duty, 4)).toEqual(["barged"]);
    expect(duty.player.x).toBe(SIDE);
    expect(duty.earned).toBe(0);
  });
});

describe("a shift", () => {
  it.each(SEEDS)("pays for a roast or so if he's good at it (%i)", (seed) => {
    const { duty, events } = play(seed, goodPlayer);
    expect(duty.earned).toBeGreaterThanOrEqual(GOOD_DUTY);
    expect(duty.earned).toBeLessThan(28);
    expect(events.at(-1)).toBe("finished");
  });

  it.each(SEEDS)("pays nothing for standing about, and less for swinging at everybody (%i)", (seed) => {
    expect(play(seed, () => ({})).duty.earned).toBe(0);
    expect(play(seed, () => ({ ladle: true })).duty.earned).toBeLessThan(play(seed, goodPlayer).duty.earned);
  });

  it.each(SEEDS)("keeps everybody on the escalator, and never two on one step (%i)", (seed) => {
    play(seed, (duty) => {
      const tourists = duty.riders.filter(({ kind }) => kind === "tourist");
      for (const { x, z } of [...duty.riders, duty.player]) {
        expect(Math.abs(x)).toBeLessThanOrEqual(SIDE);
        expect(z).toBeLessThanOrEqual(BOTTOM);
        expect(z).toBeGreaterThanOrEqual(TOP);
      }
      const slots = duty.riders.map(({ kind, slot }) => `${kind}${slot}`);
      expect(new Set(slots).size).toBe(slots.length);
      // Once they've had a moment to sort themselves out.
      const settled = tourists.filter((each) => Math.abs(each.x - each.side * SIDE) < 0.01 && each.z < 0);
      settled.forEach((a, i) => {
        for (const b of settled.slice(i + 1)) if (a.side === b.side) expect(Math.abs(a.z - b.z)).toBeGreaterThan(0.2);
      });
      return goodPlayer(duty);
    });
  });

  it("has a look for everybody who could be on there", () => {
    expect(TOURIST_LOOKS).toHaveLength(MOST.tourist);
    expect(COMMUTER_LOOKS).toHaveLength(MOST.commuter);
  });
});
