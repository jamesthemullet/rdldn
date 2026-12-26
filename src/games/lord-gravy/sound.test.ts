import { describe, expect, it } from "vitest";
import { EFFECTS, levelsFor, notesAt } from "./sound";

const quiet = { people: 0, traffic: 0, music: 0 };

describe("the sound", () => {
  it("is silent when there is nothing to hear", () => {
    expect(levelsFor(quiet)).toMatchObject({ murmur: 0, rumble: 0, music: 0 });
  });

  it("gets louder with more people, traffic and music, but never too loud", () => {
    const busy = levelsFor({ people: 500, traffic: 500, music: 100 });
    const some = levelsFor({ people: 5, traffic: 2, music: 50 });
    for (const part of ["murmur", "rumble", "music"] as const) {
      expect(some[part]).toBeGreaterThan(0);
      expect(busy[part]).toBeGreaterThan(some[part]);
      expect(busy[part]).toBeLessThanOrEqual(0.5);
    }
  });

  it("goes quieter and more muffled each time the Silence Society reach the plug", () => {
    const levels = [100, 75, 50, 25].map((music) => levelsFor({ ...quiet, music }));
    levels.slice(1).forEach((level, i) => {
      expect(level.music).toBeLessThan(levels[i].music);
      expect(level.brightness).toBeLessThan(levels[i].brightness);
    });
  });

  it("has a beat on every beat, and a tune that goes round", () => {
    for (let step = 0; step < 64; step += 1) {
      expect(notesAt(step).some(({ sound }) => sound === "kick")).toBe(step % 4 === 0);
      expect(notesAt(step + 64)).toEqual(notesAt(step));
    }
    expect(notesAt(0)).not.toEqual(notesAt(16));
  });

  it("only makes short, bearable noises", () => {
    for (const { tones = [], hisses = [] } of Object.values(EFFECTS)) {
      expect(tones.length + hisses.length).toBeGreaterThan(0);
      for (const { seconds, loud, after = 0 } of [...tones, ...hisses]) {
        expect(seconds + after).toBeLessThan(1);
        expect(loud).toBeLessThanOrEqual(0.6);
      }
    }
  });
});
