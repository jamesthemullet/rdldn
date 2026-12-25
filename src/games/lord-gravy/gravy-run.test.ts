import { describe, expect, it } from "vitest";
import { COOK, INTERACTABLES, PEA_HOMES, PICNICS, SOLIDS } from "./camden";
import type { Crowd } from "./crowd";
import { createCrowd } from "./crowd";
import { FULL_PAY, getMugged, HOT_SECONDS, HOT_TIP, payFor, type Run, type RunEvent, startRun, stepRun } from "./gravy-run";
import { createGame, type Game, hireBike, type Input, PEA_SIGHT, resolveCollisions, step, type World } from "./sim";

const frame = 1 / 60;
const world: World = {
  start: { x: 0, z: 34 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const still: Input = { x: 0, z: 0, use: false, ladle: false };
const north: Input = { ...still, z: -1 };

const go = (seconds: number, inputAt: (second: number) => Input, crowd: Crowd = [], game: Game = createGame(world)) => {
  const run = startRun(0, game);
  const events: RunEvent[] = [];
  for (let i = 0; i < seconds * 60; i += 1) {
    step(game, inputAt(i / 60), frame, world);
    events.push(...stepRun(run, game, crowd, frame));
  }
  return { run, events, game };
};

describe("carrying the gravy", () => {
  it("spills none if he stands still or takes it steady", () => {
    expect(go(20, () => still).run.gravy).toBe(100);
    expect(go(20, () => ({ ...still, z: -0.5 })).run.gravy).toBe(100);
  });

  it("puts up with a short dash, but not with going flat out", () => {
    expect(go(3, () => north).run.gravy).toBe(100);
    const { run, events } = go(14, () => north);
    expect(run.gravy).toBeLessThan(60);
    expect(run.gravy).toBeGreaterThan(10);
    expect(events.some(({ type }) => type === "drip")).toBe(true);
  });

  it("tells him to slow down once, before any of it spills", () => {
    const { run, events } = go(3.5, () => north);
    expect(events).toEqual([{ type: "tooFast" }]);
    expect(run.gravy).toBe(100);
    // Again if he lets it settle and then doesn't learn.
    const again = go(9, (second) => (second > 3.5 && second < 5.5 ? still : north));
    expect(again.events.filter(({ type }) => type === "tooFast")).toHaveLength(2);
  });

  it("lets anyone on a keyboard get it there full, by stopping now and then", () => {
    // Three and a half seconds on, one and a half off.
    const { run, game } = go(22, (second) => (second % 5 < 3.5 ? north : still));
    expect(game.player.z).toBeLessThan(-60);
    expect(run.gravy).toBe(100);
    expect(payFor(run)).toEqual({ isHot: true, pay: FULL_PAY + HOT_TIP });
  });

  it("wobbles more when he turns sharply or swings the ladle", () => {
    const steady = go(1, () => north).run.wobble;
    expect(go(1, (second) => ({ ...still, x: second % 0.4 < 0.2 ? 1 : -1 })).run.wobble).toBeGreaterThan(steady + 0.5);
    expect(go(0.1, () => ({ ...north, ladle: true })).run.wobble).toBeGreaterThan(0.3);
  });

  it("is a terrible idea on a bike", () => {
    const riding = createGame(world);
    hireBike(riding);
    expect(go(5, () => north, [], riding).run.gravy).toBeLessThan(go(5, () => north).run.gravy - 10);
  });

  it("spills when he walks into somebody, but not when they walk into him", () => {
    const [walker] = createCrowd(() => 0.5);
    const beside = [{ ...walker, x: 0.9, z: 34 }];
    expect(go(0.5, () => still, beside).run.gravy).toBe(100);
    const bumped = go(0.1, () => ({ ...still, x: 0.3 }), beside);
    expect(bumped.events).toEqual([{ type: "bump" }]);
    expect(bumped.run.gravy).toBeLessThan(100);
  });

  it("runs out in the end, and never goes below nothing", () => {
    const { run } = go(0.1, () => still);
    for (let i = 0; i < 5; i += 1) getMugged(run);
    expect(run.gravy).toBe(0);
    expect(stepRun(run, createGame(world), [], frame)).toContainEqual({ type: "empty" });
  });
});

describe("getting paid", () => {
  it("goes by what is left, with a tip if it's hot", () => {
    const cold = HOT_SECONDS + 1;
    expect(payFor({ gravy: 50, seconds: cold })).toEqual({ isHot: false, pay: FULL_PAY / 2 });
    expect(payFor({ gravy: 50, seconds: 10 })).toEqual({ isHot: true, pay: FULL_PAY / 2 + HOT_TIP });
  });

  it("sends him somewhere different each time", () => {
    const to = (runs: number): Run["to"] => startRun(runs, createGame(world)).to;
    expect(to(0)).not.toBe(to(1));
    expect(to(PICNICS.length)).toBe(to(0));
  });
});

describe("where it happens", () => {
  const places = INTERACTABLES.filter(({ id }) => id === "gravy-cook" || PICNICS.some((picnic) => picnic.id === id));

  it("has a cook and every picnic", () => {
    expect(places).toHaveLength(PICNICS.length + 1);
    for (const picnic of PICNICS) expect(COOK.z - picnic.z).toBeGreaterThan(70);
  });

  it.each(places)("leaves room at $label, away from trouble", (place) => {
    const at = { x: place.x, z: place.z };
    expect(resolveCollisions(at, 0.5, SOLIDS)).toEqual(at);
    const gap = (other: { x: number; z: number }) => Math.hypot(other.x - at.x, other.z - at.z);
    for (const other of INTERACTABLES) if (other !== place) expect(gap(other)).toBeGreaterThan(4.8);
    for (const home of PEA_HOMES) expect(gap(home)).toBeGreaterThan(PEA_SIGHT);
  });
});
