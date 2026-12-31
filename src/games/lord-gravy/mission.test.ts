import { describe, expect, it } from "vitest";
import { GYM_POSTERS, PEN_COLOURS, PUB_WORDS, REPORT_QUESTIONS } from "./dialogue";
import { answersTo, createMission, EXPENSES, finishMission, GYM, isUndercover, MOST_RIGHT, PAY_PER_ANSWER, parseMission, RECEIPTS, ringingBox, roomFor, SCHOOL, SHOP, TUB_PRICE } from "./mission";
import { BAR_STAFF, PUB_PEOPLE } from "./people";
import { PHONE_BOX_DOORS, PHONE_BOXES } from "./phone-boxes";
import { PUBS } from "./pubs";
import { createQuest, mothersDayTable } from "./quest";
import { PARK_DOORS } from "./regents-park";
import { createGame, parseSave, toSave } from "./sim";
import { isStationOpen, STATIONS, TUBE_FARE } from "./trains";
import { EXTRAS } from "./visit";

const newGame = (changes = {}) =>
  Object.assign(createGame({ start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] }), changes);

describe("the ringing phone", () => {
  it("waits for his first roast, and then rings in whichever box is nearest, anywhere in London", () => {
    PHONE_BOX_DOORS.forEach(({ x, z }, i) => {
      const game = newGame();
      Object.assign(game.player, { x, z });
      expect(ringingBox(game)).toBeNull();
      game.eatenAt.push("hillgate");
      expect(ringingBox(game)).toEqual(PHONE_BOXES[i]);
    });
  });

  it("can't be heard from miles away, and stops once he's got the job", () => {
    const game = newGame({ eatenAt: ["hillgate"] });
    Object.assign(game.player, { x: 1000, z: 1000 });
    expect(ringingBox(game)).toBeNull();
    Object.assign(game.player, PHONE_BOXES[0]);
    game.mission = createMission();
    expect(ringingBox(game)).toBeNull();
  });
});

describe("the job", () => {
  it("goes gym, shop, canteen, and then nobody lets him back in", () => {
    const mission = createMission();
    expect(roomFor(null)).toBeNull();
    const rooms = (["gym", "shop", "canteen", "report", "done"] as const).map((stage) => roomFor({ ...mission, stage }));
    expect(rooms).toEqual([GYM, SHOP, SCHOOL, null, null]);
  });

  it("keeps him in disguise until he has reported back, and opens Baker Street station", () => {
    const game = newGame({ eatenAt: ["hillgate"] });
    const station = STATIONS["baker-street"];
    expect([isUndercover(game), isStationOpen(game, station)]).toEqual([false, false]);
    game.mission = createMission();
    expect([isUndercover(game), isStationOpen(game, station)]).toEqual([true, true]);
    expect(isStationOpen(game, STATIONS["st-pancras"])).toBe(false);
    game.mission.stage = "done";
    expect(isUndercover(game)).toBe(false);
    expect(isStationOpen(newGame({ eatenAt: [SCHOOL] }), station)).toBe(true);
  });

  it("gives him enough to do all of it", () => {
    const roast = PUBS.find(({ id }) => id === SCHOOL)?.roast?.price ?? 0;
    expect(TUBE_FARE + Math.max(...RECEIPTS) + TUB_PRICE + roast).toBeLessThanOrEqual(EXPENSES);
  });

  it("pays him for what he noticed, once", () => {
    const mission = createMission(() => 0.99);
    expect(mission.facts).toEqual({ poster: 2, colour: 2, total: 2 });
    const right = answersTo(mission.facts);
    const game = newGame({ money: 0, mission: { ...mission, stage: "report", hasRightPen: true } });
    expect(finishMission(game, right)).toEqual({ right: MOST_RIGHT, paid: MOST_RIGHT * PAY_PER_ANSWER });
    expect(finishMission(game, right)).toBeNull();
    expect(game.money).toBe(MOST_RIGHT * PAY_PER_ANSWER);
    const useless = newGame({ money: 0, mission: { ...mission, stage: "report" } });
    expect(finishMission(useless, right.map((answer) => (answer + 1) % 3))).toEqual({ right: 0, paid: 0 });
  });

  it("has three answers to everything, all different", () => {
    expect(REPORT_QUESTIONS).toHaveLength(answersTo(createMission().facts).length);
    for (const options of [GYM_POSTERS.map(({ name }) => name), PEN_COLOURS, RECEIPTS.map(String), ...REPORT_QUESTIONS.map((question) => question.options)]) expect(new Set(options).size).toBe(3);
  });

  it("is remembered, and damage to it doesn't lose the rest of the save", () => {
    const game = newGame({ eatenAt: ["hillgate"], mission: { ...createMission(), stage: "shop", hasRightPen: true } });
    const saved = toSave(game);
    expect(parseSave(JSON.stringify(saved))?.mission).toEqual(game.mission);
    for (const bad of [undefined, 7, {}, { stage: "lunch", facts: { poster: 0, colour: 0, total: 0 } }, { stage: "gym", facts: { poster: 9, colour: 0, total: 0 } }]) {
      expect(parseMission(bad)).toBeNull();
      expect(parseSave(JSON.stringify({ ...saved, mission: bad }))).toMatchObject({ eatenAt: ["hillgate"], mission: null });
    }
  });
});

describe("the school", () => {
  it("has a door, and people and things in each room", () => {
    expect(PARK_DOORS.map(({ id }) => id)).toEqual([SCHOOL]);
    for (const room of [GYM, SHOP, SCHOOL]) {
      expect(PUB_WORDS[room].people).toHaveLength(2);
      expect(PUB_WORDS[room].extra).toBeDefined();
      expect(EXTRAS[room]).toBeDefined();
      expect(PUB_PEOPLE[room]).toHaveLength(2);
      expect(BAR_STAFF[room]).toBeDefined();
    }
  });

  it("never has the only table on Mother's Day, because he might not be able to get in", () => {
    const quest = createQuest(undefined, () => 0);
    quest.hasPotato = true;
    quest.stage = "clue";
    expect(mothersDayTable(quest, PUBS.flatMap(({ id }) => (id === SCHOOL ? [] : [id])))).toBeUndefined();
  });
});
