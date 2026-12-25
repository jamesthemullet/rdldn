import { describe, expect, it } from "vitest";
import { INTERACTABLES, SOLIDS, START } from "./camden";
import { POTATO_PUBS, PUBS } from "./pubs";
import {
  BOOKED_PUB,
  CUSTOMERS,
  canSee,
  createQuest,
  DAVE,
  ELON_HITS_NEEDED,
  ELON_HOME,
  findPotato,
  hasHadRoast,
  isBookedUp,mothersDayTable, 
  parseQuestSave,
  type Quest,
  type QuestEvent,
  SALE_PRICE,
  SALES_NEEDED,
  salesMade,
  startDealing,
  startElon,
  stepQuest,
  toQuestSave } from "./quest";
import { createGame, type Game, type Input, resolveCollisions, step, type World } from "./sim";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const frame = 1 / 60;
const world: World = {
  start: START,
  solids: SOLIDS,
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [START],
  interactables: INTERACTABLES,
};
const tick = (game: Game, quest: Quest, input: Partial<Input> = {}): QuestEvent[] => {
  const all = { ...still, ...input };
  return [...step(game, all, frame, world), ...stepQuest(quest, game, all, frame, world, () => 0.5)];
};
const dealing = () => {
  const game = createGame(world);
  const quest = createQuest();
  startDealing(quest, game);
  // Out of the way at the north end, looking north.
  Object.assign(quest.officer, { z: -26, direction: -1 });
  Object.assign(game.player, CUSTOMERS[0]);
  return { game, quest };
};

describe("the people on the street", () => {
  it("stand in the open, away from anything else that uses the Talk button", () => {
    const people = [DAVE, ...CUSTOMERS];
    for (const at of people) {
      expect(resolveCollisions(at, 0.5, SOLIDS)).toEqual(at);
      for (const other of [...INTERACTABLES, ...people].filter((thing) => thing !== at)) {
        expect(Math.hypot(at.x - other.x, at.z - other.z)).toBeGreaterThan(4.8);
      }
    }
  });
});

describe("dealing granules", () => {
  it("starts with enough to sell", () => {
    expect(dealing().game.granules).toBeGreaterThan(0);
  });

  it("sells once to each customer", () => {
    const { game, quest } = dealing();
    const { money, granules } = game;
    expect(tick(game, quest, { use: true })).toContainEqual({ type: "sold" });
    expect(game).toMatchObject({ money: money + SALE_PRICE, granules: granules - 1 });
    expect(tick(game, quest, { use: true })).toEqual([]);
    expect(salesMade(quest)).toBe(1);
  });

  it("needs granules", () => {
    const { game, quest } = dealing();
    game.granules = 0;
    expect(tick(game, quest, { use: true })).toContainEqual({ type: "noGranules" });
  });

  it("loses the lot if the officer is looking", () => {
    const { game, quest } = dealing();
    Object.assign(quest.officer, { z: CUSTOMERS[0].z - 7, direction: 1, clock: 0 });
    expect(tick(game, quest, { use: true })).toContainEqual({ type: "caught" });
    expect(game.granules).toBe(0);
    expect(salesMade(quest)).toBe(0);
  });

  it("can't be seen from behind or far away", () => {
    const officer = { x: 0, z: 0, facing: 0 };
    expect(canSee(officer, { x: 0, z: 5 })).toBe(true);
    expect(canSee(officer, { x: 0, z: -5 })).toBe(false);
    expect(canSee(officer, { x: 0, z: 30 })).toBe(false);
  });

  /** Five metres in front of her, on her side of the road. */
  const spotted = () => {
    const scene = dealing();
    Object.assign(scene.quest.officer, { z: 8, direction: 1, clock: 0 });
    Object.assign(scene.game.player, { x: 3.2, z: 13 });
    return scene;
  };

  it("sends the officer after him if she sees him with granules", () => {
    const { game, quest } = spotted();
    const events = Array.from({ length: 60 * 4 }, () => tick(game, quest)).flat();
    expect(events).toEqual([{ type: "spotted" }, { type: "caught" }]);
    expect(game.granules).toBe(0);
    expect(quest.officer.chaseFor).toBe(0);
  });

  it("leaves him alone if his pockets are empty", () => {
    const { game, quest } = spotted();
    game.granules = 0;
    expect(Array.from({ length: 60 * 4 }, () => tick(game, quest)).flat()).toEqual([]);
  });

  it("gives up once he is off the High Street, and then goes back to her beat", () => {
    const away = spotted();
    away.quest.officer.chaseFor = 3;
    Object.assign(away.game.player, { x: 30, z: 13 });
    const events = Array.from({ length: 60 * 12 }, () => tick(away.game, away.quest)).flat();
    expect(events).toEqual([{ type: "gotAway" }]);
    expect(away.game.granules).toBeGreaterThan(0);
    expect(away.quest.officer.x).toBe(3.2);
  });

  it("gives every customer a regular chance to buy unseen", () => {
    const { game, quest } = dealing();
    // Watching from somewhere she never goes.
    Object.assign(game.player, { x: 30, z: 13 });
    const unseen = CUSTOMERS.map(() => 0);
    for (let i = 0; i < 60 * 60; i += 1) {
      tick(game, quest);
      CUSTOMERS.forEach((at, c) => {
        if (!canSee(quest.officer, at)) unseen[c] += 1;
      });
    }
    for (const frames of unseen) {
      expect(frames).toBeGreaterThan(60 * 30);
      expect(frames).toBeLessThan(60 * 60);
    }
  });

  it("stops once enough are sold", () => {
    const { game, quest } = dealing();
    quest.served = CUSTOMERS.map((_, i) => i > 0);
    expect(salesMade(quest)).toBe(SALES_NEEDED);
    expect(tick(game, quest, { use: true })).toEqual([]);
  });
});

describe("King Elon", () => {
  const facingElon = () => {
    const game = createGame(world);
    const quest = createQuest();
    startElon(quest);
    Object.assign(game.player, { x: ELON_HOME.x + 5, z: ELON_HOME.z });
    return { game, quest };
  };

  it("shrugs off the ladle until he crashes", () => {
    const { game, quest } = facingElon();
    Object.assign(game.player, { x: ELON_HOME.x + 1.8, facing: -Math.PI / 2 });
    expect(tick(game, quest, { ladle: true })).toContainEqual({ type: "elonShrugged" });
    expect(quest.elonHits).toBe(0);
  });

  it("hurts Lord Gravy if he stands in the way", () => {
    const { game, quest } = facingElon();
    const events = Array.from({ length: 150 }, () => tick(game, quest)).flat();
    expect(events).toContainEqual({ type: "hurt" });
  });

  it("crashes when he misses, and can be beaten", () => {
    const { game, quest } = facingElon();
    const events: QuestEvent[] = [];
    for (let i = 0; i < 60 * 90 && quest.stage === "elon"; i += 1) {
      const { elon } = quest;
      const { player } = game;
      const [dx, dz] = [elon.x - player.x, elon.z - player.z];
      const gap = Math.hypot(dx, dz) || 1;
      // Sidestep the charge, then run in and swing once he is seeing stars.
      const input =
        elon.state === "stunned"
          ? { x: dx / gap, z: dz / gap, ladle: gap < 2.1 }
          : { x: -dz / gap, z: dx / gap };
      game.energy = 6;
      events.push(...tick(game, quest, input));
    }
    expect(events.filter(({ type }) => type === "elonHit")).toHaveLength(ELON_HITS_NEEDED - 1);
    expect(events.at(-1)?.type).toBe("elonBeaten");
    expect(quest.stage).toBe("clue");
  });
});

describe("the golden potato", () => {
  it("can be in any suitable pub", () => {
    expect(createQuest(undefined, () => 0).potatoAt).toBe(POTATO_PUBS[0]);
    expect(createQuest(undefined, () => 0.99).potatoAt).toBe(POTATO_PUBS.at(-1));
    expect(POTATO_PUBS).toEqual([
      "spread-eagle",
      "lord-southampton",
      "bull-and-last",
      "michael-nadra",
      "guanabana",
      "yorkshire-burrito",
    ]);
  });

  it("is found once, and only in the right pub", () => {
    const quest = createQuest(undefined, () => 0);
    expect(findPotato(quest, "lock-tavern")).toBe(false);
    expect(findPotato(quest, quest.potatoAt)).toBe(true);
    expect(findPotato(quest, quest.potatoAt)).toBe(false);
  });

  it("can always be reached, because the booked pub opens up at the end of the story", () => {
    const quest = createQuest();
    expect(isBookedUp(quest, BOOKED_PUB)).toBe(true);
    expect(isBookedUp(quest, "spread-eagle")).toBe(false);
    quest.stage = "clue";
    expect(isBookedUp(quest, BOOKED_PUB)).toBe(false);
  });
});

describe("never the same roast twice", () => {
  const quest = () => ({ ...createQuest(), potatoAt: "spread-eagle" });

  it("serves him once at each pub", () => {
    expect(hasHadRoast(quest(), [], "lock-tavern")).toBe(false);
    expect(hasHadRoast(quest(), ["lock-tavern"], "lock-tavern")).toBe(true);
    expect(hasHadRoast(quest(), ["lock-tavern"], "lord-southampton")).toBe(false);
  });

  it("never locks an old save out of the potato", () => {
    const eatenAt = [...POTATO_PUBS];
    expect(hasHadRoast(quest(), eatenAt, "spread-eagle")).toBe(false);
    expect(hasHadRoast({ ...quest(), hasPotato: true }, eatenAt, "spread-eagle")).toBe(true);
  });
});

describe("saving the story", () => {
  it("carries on where it left off, with the potato in the same place", () => {
    const quest = createQuest();
    Object.assign(quest, { stage: "elon", elonHits: 2, hasPotato: true });
    quest.served[1] = true;
    const save = toQuestSave(quest);
    expect(parseQuestSave(JSON.stringify(save))).toEqual(save);
  });

  it.each([
    null,
    "nope",
    "null",
    "{}",
    '{"stage":"lunch","served":[],"elonHits":0,"potatoAt":"spread-eagle"}',
    '{"stage":"new","served":[],"elonHits":0,"potatoAt":"lock-tavern"}',
  ])("starts again if the save is missing or damaged: %s", (raw) => {
    expect(parseQuestSave(raw)).toBeUndefined();
  });
});

describe("Mother's Day", () => {
  it("always leaves one table, at a pub he can still eat at", () => {
    const quest = createQuest(undefined, () => 0);
    quest.hasPotato = true;
    expect(mothersDayTable(quest, [])).toBe("spread-eagle");
    expect(mothersDayTable(quest, ["spread-eagle"])).toBe("lock-tavern");
  });

  it("leaves the booked-up pub to Dave", () => {
    const quest = createQuest(undefined, () => 0);
    quest.hasPotato = true;
    const eaten = PUBS.flatMap(({ id, isStall }) => (id === BOOKED_PUB || isStall ? [] : [id]));
    expect(mothersDayTable(quest, eaten)).toBeUndefined();
    quest.stage = "clue";
    expect(mothersDayTable(quest, eaten)).toBe("lord-southampton");
  });
});
