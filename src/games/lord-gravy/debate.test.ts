import { describe, expect, it } from "vitest";
import { START } from "./camden";
import { answer, type Comeback, canDebate, comebackOrder, type Debate, HIS_CRATE, LISTENERS, listenerSpot, OFF_THE_CRATE, RIVAL_CRATE, ROUNDS, startDebate } from "./debate";
import { ARGUMENTS, debateReaction } from "./dialogue";
import { WEST_SOLIDS } from "./notting-hill";
import { LISTENER_LOOKS } from "./people";
import { createGame, parseSave, resolveCollisions, toSave, type World } from "./sim";

const world: World = { start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
/** Gives these comebacks in order, until somebody wins. */
const play = (...comebacks: Comeback[]) => {
  const debate = startDebate(ARGUMENTS.length);
  for (const comeback of comebacks) {
    const result = answer(debate, comeback);
    if (result) return { result, debate };
  }
  return { result: null, debate };
};

describe("the shouting match", () => {
  it("is won with three good comebacks out of five, and lost with two", () => {
    expect(play("good", "weak", "good", "weak", "good").result).toBe("won");
    expect(play("weak", "good", "weak", "good", "weak").result).toBe("lost");
  });

  it("stops early if everybody is on one side", () => {
    expect(play("good", "good", "good")).toMatchObject({ result: "won", debate: { fans: LISTENERS, round: 3 } });
    expect(play("bad", "bad")).toMatchObject({ result: "lost", debate: { fans: 0, round: 2 } });
  });

  it("isn't won by guessing very often", () => {
    const random = seeded(7);
    const wins = Array.from({ length: 1000 }, () => play(...Array.from({ length: ROUNDS }, () => comebackOrder(random)[0]))).filter(({ result }) => result === "won");
    expect(wins.length).toBeGreaterThan(50);
    expect(wins.length).toBeLessThan(300);
  });

  it("never repeats an argument, or uses one from last time", () => {
    const random = seeded(3);
    let last: Debate = startDebate(ARGUMENTS.length, [], random);
    for (let i = 0; i < 20; i += 1) {
      const next = startDebate(ARGUMENTS.length, last.arguments, random);
      expect(new Set([...next.arguments, ...last.arguments]).size).toBe(ROUNDS * 2);
      last = next;
    }
  });

  it("is once a Sunday, and a reload doesn't change that", () => {
    const game = createGame(world);
    expect(canDebate(game)).toBe(true);
    Object.assign(game, { debateSunday: game.sundays, debatesWon: 2 });
    const again = createGame(world, parseSave(JSON.stringify(toSave(game))) ?? undefined);
    expect(canDebate(again)).toBe(false);
    expect(again.debatesWon).toBe(2);
    again.sundays += 1;
    expect(canDebate(again)).toBe(true);
  });
});

describe("the crowd", () => {
  it("have a look each, and a place each, clear of both crates", () => {
    expect(LISTENER_LOOKS).toHaveLength(LISTENERS);
    for (let fans = 0; fans <= LISTENERS; fans += 1) {
      const spots = Array.from({ length: LISTENERS }, (_, i) => listenerSpot(i, fans));
      expect(spots.filter(({ isFan }) => isFan)).toHaveLength(fans);
      spots.forEach((a, i) => {
        for (const b of [...spots.slice(i + 1), HIS_CRATE, RIVAL_CRATE]) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.8);
      });
    }
  });

  it("aren't in the way of him getting down", () => {
    expect(resolveCollisions(OFF_THE_CRATE, 0.5, WEST_SOLIDS)).toMatchObject(OFF_THE_CRATE);
  });
});

describe("the arguments", () => {
  it("have three different comebacks each, and all say how the crowd took it", () => {
    for (const { shout, comebacks } of ARGUMENTS) expect(new Set([shout, ...Object.values(comebacks)]).size).toBe(4);
    for (const comeback of ["good", "weak", "bad"] as const) {
      const said = Array.from({ length: ROUNDS }, (_, round) => debateReaction(comeback, round, 6, LISTENERS));
      expect(new Set(said).size).toBe(ROUNDS);
      for (const line of said) expect(line).toContain("6 for on top, 4 for on the side");
    }
  });
});
