// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { canAnnounce, earnedFrom, GLARED_AT, GOOD_ANNOUNCING, PLACES, payPerCommuter, placesFor, shoutPlatform, startAnnouncing, stepAnnouncing } from "./announcer";
import { createAnnouncerBoard } from "./announcer-board";
import { createGame, parseSave, toSave, type World } from "./sim";

const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const platformFor = ({ board, commuter }: ReturnType<typeof startAnnouncing>) => board.indexOf(commuter.place) + 1;
/** A whole shift, with an answer every so many seconds. */
const work = (seed: number, shifts: number, every: number, answer: (job: ReturnType<typeof startAnnouncing>, random: () => number) => number) => {
  const random = seeded(seed);
  const job = startAnnouncing(shifts, random);
  let wait = every;
  while (job.left > 0) {
    stepAnnouncing(job, dt, random);
    wait -= dt;
    if (wait > 0) continue;
    wait = every;
    shoutPlatform(job, answer(job, random), random);
  }
  return job;
};

describe("the announcer job", () => {
  it("pays for the right platform, and sends everybody else to Peterborough", () => {
    const job = startAnnouncing(0, () => 0);
    expect(shoutPlatform(job, platformFor(job))).toBe("right");
    expect(shoutPlatform(job, (platformFor(job) % job.board.length) + 1)).toBe("wrong");
    expect(job).toMatchObject({ sentRight: 1, sentWrong: 1 });
    expect(earnedFrom(job)).toBe(1);
  });

  it("has him glared at after a wrong one, when nobody will listen", () => {
    const job = startAnnouncing(0, () => 0);
    shoutPlatform(job, (platformFor(job) % job.board.length) + 1);
    expect(shoutPlatform(job, platformFor(job))).toBeNull();
    for (let t = 0; t < GLARED_AT + 0.1; t += dt) stepAnnouncing(job, dt);
    expect(shoutPlatform(job, platformFor(job))).toBe("right");
  });

  it("goes by what the board says now, which always has every place on it once", () => {
    const random = seeded(4);
    const job = startAnnouncing(2, random);
    let changes = 0;
    while (job.left > 0) {
      const before = [...job.board];
      const events = stepAnnouncing(job, dt, random);
      expect([...job.board].sort()).toEqual([...PLACES].sort());
      if (!events.includes("changed")) continue;
      changes += 1;
      expect(job.board.filter((place, i) => place !== before[i]).sort()).toEqual([...job.changed].sort());
    }
    expect(changes).toBeGreaterThan(5);
    expect(job.missed).toBeGreaterThan(5);
  });

  it("pays well for looking, and badly for guessing", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      expect(work(seed, 0, 2.2, platformFor).sentRight, `looking ${seed}`).toBeGreaterThanOrEqual(GOOD_ANNOUNCING);
      expect(work(seed, 0, 0.3, ({ board }, random) => 1 + Math.floor(random() * board.length)).sentRight, `guessing ${seed}`).toBeLessThan(GOOD_ANNOUNCING);
    }
  });

  it("gets harder each time, up to a point, but never too quick to answer", () => {
    expect([0, 1, 2, 9].map((shifts) => placesFor(shifts).length)).toEqual([4, 5, 6, 6]);
    expect([0, 1, 2, 9].map(payPerCommuter)).toEqual([1, 1, 1.5, 1.5]);
    const patience = (shifts: number) => startAnnouncing(shifts).commuter.patience;
    expect(patience(3)).toBeLessThan(patience(0));
    expect(patience(50)).toBe(patience(5));
    for (const seed of [1, 2, 3]) expect(work(seed, 50, 2.8, platformFor).sentRight, String(seed)).toBeGreaterThanOrEqual(GOOD_ANNOUNCING);
  });

  it("is once a Sunday, which is saved", () => {
    const world: World = { start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
    const game = createGame(world);
    expect(canAnnounce(game)).toBe(true);
    game.announcerSunday = game.sundays;
    game.announcerShifts = 3;
    const saved = createGame(world, parseSave(JSON.stringify(toSave(game))));
    expect(canAnnounce(saved)).toBe(false);
    expect(saved.announcerShifts).toBe(3);
    saved.sundays += 1;
    expect(canAnnounce(saved)).toBe(true);
  });

  it("can be played with the number keys, and pays him once if he walks off", () => {
    document.body.innerHTML = "<dialog><p></p><ul></ul><p></p><i></i><p></p><div></div></dialog>";
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const [clock, commuter, result] = document.querySelectorAll("p");
    const paid: number[] = [];
    const board = createAnnouncerBoard(
      { dialog, clock, commuter, result, board: document.querySelector("ul") as HTMLElement, patience: document.querySelector("i") as HTMLElement, platforms: document.querySelector("div") as HTMLElement },
      { onDone: (job) => paid.push(earnedFrom(job)) }
    );
    board.open(0);
    expect(document.querySelectorAll("button:not([hidden])")).toHaveLength(4);
    const wanted = PLACES.findIndex((place) => commuter.textContent?.toUpperCase().includes(place.toUpperCase()));
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: String(wanted + 1) }));
    expect(clock.textContent).toContain("£1");
    dialog.close();
    expect(board.isOpen()).toBe(false);
    expect(paid).toEqual([1]);
  });
});
