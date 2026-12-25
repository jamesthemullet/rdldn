import { describe, expect, it } from "vitest";
import { DINERS } from "./camden";
import {
  answersTo,
  createMixUp,
  DISHES,
  isTrue,
  makePuzzle,
  PUZZLES,
  parseMixUpSave,
  platesLeft,
  platesRight,
  serve,
  toMixUpSave,
} from "./mix-up";

const puzzles = Array.from({ length: PUZZLES }, (_, seed) => makePuzzle(seed));

describe("The Great Roast Mix-Up", () => {
  it("has a seat for every plate", () => {
    expect(DINERS).toHaveLength(DISHES.length);
  });

  it("has exactly one answer, whichever version he gets, and nobody lies", () => {
    for (const { order, clues } of puzzles) {
      expect(answersTo(clues)).toEqual([order]);
      clues.forEach((clue, seat) => {
        expect(isTrue(clue, seat, order)).toBe(true);
      });
    }
  });

  it("gives everyone a different sort of clue", () => {
    for (const { clues } of puzzles) expect(new Set(clues.map(({ kind }) => kind)).size).toBe(clues.length);
  });

  it("can be any of the 24 orders", () => {
    expect(new Set(puzzles.map(({ order }) => order.join())).size).toBe(24);
  });

  it("swaps two plates when one is already on the table", () => {
    const mixUp = createMixUp(undefined, () => 0);
    serve(mixUp, 0, "beef");
    serve(mixUp, 1, "lamb");
    serve(mixUp, 1, "beef");
    expect(mixUp.served).toEqual(["lamb", "beef", null, null]);
    expect(platesLeft(mixUp)).toBe(2);
  });

  it("counts the right ones", () => {
    const mixUp = createMixUp(undefined, () => 0.5);
    mixUp.order.forEach((dish, seat) => {
      serve(mixUp, seat, dish);
    });
    expect(platesRight(mixUp)).toBe(4);
    serve(mixUp, 0, mixUp.order[1]);
    expect(platesRight(mixUp)).toBe(2);
  });

  it("is the same puzzle when he comes back", () => {
    const mixUp = createMixUp(undefined, () => 0.7);
    mixUp.stage = "on";
    serve(mixUp, 2, "chicken");
    expect(createMixUp(parseMixUpSave(JSON.stringify(toMixUpSave(mixUp))))).toEqual(mixUp);
  });

  it.each([null, "", "{", "null", '{"stage":"on"}', '{"seed":9999,"stage":"on","served":[]}'])(
    "starts again if the save is damaged: %s",
    (raw) => {
      expect(parseMixUpSave(raw)).toBeUndefined();
    }
  );

  it("doesn't let a damaged save serve the same plate twice", () => {
    const save = parseMixUpSave('{"seed":1,"stage":"on","served":["beef","beef",null,null]}');
    expect(save?.served).toEqual([null, null, null, null]);
  });
});
