import { describe, expect, it } from "vitest";
import { START } from "./camden";
import { createAcross, createCrowd, createStanders, PERSONAL_SPACE, stepAcross, stepCrowd } from "./crowd";
import { LOCAL_LINES, SOHO_LINES } from "./dialogue";
import { createOverheard, stepOverheard } from "./overheard";
import { createGame, resolveCollisions } from "./sim";
import { SOHO_INTERACTABLES, SOHO_SOLIDS } from "./soho";
import { MARCHER_LOOKS, OLD_COMPTON, SOHO_LOOKS, SOHO_TOWN } from "./soho-people";

const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const gap = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const kinds = Object.keys(SOHO_LINES).sort();

describe("the people of Soho", () => {
  it("has every sort of local, both walking and standing about, and plenty of ordinary people", () => {
    const { people, standing } = SOHO_TOWN;
    for (const lot of [people, standing]) {
      expect([...new Set(lot.flatMap(({ kind }) => kind ?? []))].sort()).toEqual(kinds);
    }
    expect(people.filter(({ kind }) => !kind).length).toBeGreaterThanOrEqual(8);
    expect([...people, ...standing, ...OLD_COMPTON.people, ...MARCHER_LOOKS]).toHaveLength(SOHO_LOOKS.length);
  });

  it("has a path for everyone, clear of every wall and anybody standing about", () => {
    expect(new Set(createCrowd(seeded(1), SOHO_TOWN).map(({ path }) => path)).size).toBe(SOHO_TOWN.paths.length);
    for (const { middle, side, nearest, furthest, minZ, maxZ } of SOHO_TOWN.paths) {
      for (const out of [nearest, furthest]) {
        for (let z = minZ; z <= maxZ; z += 0.5) {
          const at = { x: middle + side * out, z };
          expect(resolveCollisions(at, 0.4, SOHO_SOLIDS)).toEqual(at);
        }
      }
    }
  });

  it("keeps Old Compton Street clear for everyone too, and keeps them moving", () => {
    for (const { middle, side, nearest, furthest, minZ, maxZ } of OLD_COMPTON.paths) {
      for (const out of [nearest, furthest]) {
        for (let x = minZ; x <= maxZ; x += 0.5) {
          const at = { x, z: middle + side * out };
          expect(resolveCollisions(at, 0.4, SOHO_SOLIDS)).toEqual(at);
        }
      }
    }
    const random = seeded(4);
    const crowd = createAcross(random, OLD_COMPTON);
    const game = createGame({ start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });
    const range = crowd.map(({ x }) => ({ min: x, max: x }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepAcross(crowd, game, 1 / 60, random);
      crowd.forEach(({ x, z }, who) => {
        range[who] = { min: Math.min(range[who].min, x), max: Math.max(range[who].max, x) };
        expect(Math.abs(z - 259)).toBeLessThan(2.5);
      });
    }
    for (const { min, max } of range) expect(max - min).toBeGreaterThan(20);
  });

  it("keeps moving for three minutes without anyone getting stuck", () => {
    const random = seeded(4);
    const crowd = createCrowd(random, SOHO_TOWN);
    const game = createGame({ start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });
    const range = crowd.map(({ z }) => ({ min: z, max: z }));
    for (let i = 0; i < 180 * 60; i += 1) {
      stepCrowd(crowd, game, 1 / 60, random);
      crowd.forEach(({ z }, who) => {
        range[who] = { min: Math.min(range[who].min, z), max: Math.max(range[who].max, z) };
      });
    }
    for (const { min, max } of range) expect(max - min).toBeGreaterThan(30);
  });

  it("has nobody standing in a wall, in front of a sign, or on somebody's foot", () => {
    const standers = createStanders(SOHO_TOWN);
    // Everybody standing about is in the way too, so leave them out.
    const walls = SOHO_SOLIDS.filter(({ x, z }) => !standers.some((stander) => stander.x === x && stander.z === z));
    for (const { x, z } of standers) expect(resolveCollisions({ x, z }, 0.5, walls)).toEqual({ x, z });
    standers.forEach((stander, i) => {
      for (const sign of SOHO_INTERACTABLES) expect(gap(stander, sign)).toBeGreaterThan(2.4);
      for (const other of standers.slice(i + 1)) expect(gap(stander, other)).toBeGreaterThan(PERSONAL_SPACE);
      expect(stander.friend?.kind).toBe(stander.kind);
    });
  });

  it("lets two of a kind talk about their own sort of thing", () => {
    for (const stander of createStanders(SOHO_TOWN)) {
      const heard = createOverheard();
      for (let i = 0; i < 40; i += 1) stepOverheard(heard, [stander], stander, 0.1, null, () => 0);
      const { kind = "society" } = stander;
      expect(heard.now?.line).toBe(LOCAL_LINES[kind].chats[0][0]);
    }
  });

  it("says something in character, or something anybody in Soho might", () => {
    const [walker] = createCrowd(seeded(1), SOHO_TOWN);
    const heard = createOverheard();
    for (let i = 0; i < 40; i += 1) stepOverheard(heard, [walker], walker, 0.1, null, () => 0);
    expect(walker.kind).toBe("drag");
    expect(SOHO_LINES.drag.mutterings).toContain(heard.now?.line);
  });
});
