import { describe, expect, it } from "vitest";
import { ARENA, CREEPER_HOMES, createCreepers, type FightEvent, isDark, sizeOf, startFight, stepCreepers, stepFight, TERRY } from "./black-gravy";
import { areasLeft, canFillIn, createTar, JUGS_NEEDED, jugFrom, parseTar, type Tar } from "./gravy-jugs";
import { EAST_SOLIDS } from "./kings-cross";
import { PUBS } from "./pubs";
import { reputationOf } from "./reputation";
import { createGame, type Input, parseSave, resolveCollisions, step, toSave, type World } from "./sim";

const world: World = { start: { x: 255, z: 72 }, solids: EAST_SOLIDS, peaHomes: [], puddleHomes: [], tins: [], busStops: [{ x: 0, z: 0 }], interactables: [] };
const still: Input = { x: 0, z: 0, use: false, ladle: false };
const DT = 1 / 60;
const half = () => 0.5;
const pub = (id: string) => {
  const found = PUBS.find((each) => each.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("jugs of proper gravy", () => {
  const loose: Tar = { stage: "loose", jugs: [] };

  it("only come from somewhere good that he has already eaten at, one from each area", () => {
    expect(jugFrom(loose, ["rotunda"], pub("rotunda"))).toBe("kings-cross");
    expect(jugFrom(loose, [], pub("rotunda"))).toBeNull();
    expect(jugFrom(loose, ["islington-town-house"], pub("islington-town-house"))).toBeNull();
    expect(jugFrom({ ...loose, jugs: ["kings-cross"] }, ["rotunda"], pub("rotunda"))).toBeNull();
    expect(jugFrom(createTar(), ["rotunda"], pub("rotunda"))).toBeNull();
  });

  it("can be had in every area, somewhere that doesn't care who he is", () => {
    const easy = PUBS.filter(({ needs, hasClosed }) => !needs && !hasClosed).map(({ id }) => id);
    for (const area of areasLeft(loose)) expect(canFillIn(area, easy), area).toBe(true);
    expect(areasLeft(loose).length).toBeGreaterThanOrEqual(JUGS_NEEDED);
  });

  it("survive being saved, and damage puts it back to sleep", () => {
    const game = createGame(world);
    game.tar = { stage: "loose", jugs: ["camden", "soho"] };
    expect(parseSave(JSON.stringify(toSave(game)))?.tar).toEqual(game.tar);
    for (const bad of [undefined, null, 3, { stage: "angry" }]) expect(parseTar(bad)).toEqual(createTar());
    expect(parseTar({ stage: "loose", jugs: ["camden", "camden", "mars"] }).jugs).toEqual(["camden"]);
  });
});

describe("the Black Gravy", () => {
  it("makes Islington dark until it's beaten, and nowhere else", () => {
    expect(isDark({ stage: "loose", jugs: [] }, { x: 256, z: 72 })).toBe(true);
    expect(isDark({ stage: "loose", jugs: [] }, { x: 189, z: 72 })).toBe(false);
    expect(isDark({ stage: "set", jugs: [] }, { x: 256, z: 72 })).toBe(false);
  });

  it("is never inside a wall, and nor is Terry", () => {
    const corners = [ARENA.minX, 264, ARENA.maxX].flatMap((x) => [ARENA.minZ, ARENA.maxZ].map((z) => ({ x, z })));
    for (const { x, z } of [...CREEPER_HOMES, TERRY, ...corners]) expect(resolveCollisions({ x, z }, 0.5, EAST_SOLIDS), `${x}, ${z}`).toMatchObject({ x, z });
  });

  it("creeps after him, sticks to his boots, and doesn't mind the ladle", () => {
    const game = createGame({ ...world, start: { x: 270, z: 57 } });
    const creepers = createCreepers();
    const seen = new Set<string>();
    for (let i = 0; i < 400 && !seen.has("tarStuck"); i += 1) {
      step(game, { ...still, ladle: true }, DT, world, half);
      for (const { type } of stepCreepers(creepers, game, world, DT, half)) seen.add(type);
    }
    expect([...seen]).toEqual(expect.arrayContaining(["tarThrough", "hurt", "tarStuck"]));
    expect(game.stuckFor).toBeGreaterThan(0);
  });

  it("leaves him alone while he's near Terry", () => {
    const game = createGame({ ...world, start: { x: TERRY.x + 1.4, z: TERRY.z + 1 } });
    const creepers = createCreepers();
    for (let i = 0; i < 1200; i += 1) expect(stepCreepers(creepers, game, world, DT, half)).toEqual([]);
  });

  /** Goes for whatever he should be after, swings when he's close, and gets out of the rings. */
  const play = (isTrying: boolean) => {
    const game = createGame(world);
    const fight = startFight();
    const events: FightEvent["type"][] = [];
    for (let i = 0; i < 60 * 90; i += 1) {
      const { player } = game;
      const isInRing = fight.blobs.some((blob) => Math.hypot(blob.x - player.x, blob.z - player.z) < 2);
      const target = fight.ketchup && !fight.hasKetchup ? fight.ketchup : fight;
      const [dx, dz] = [target.x - player.x, target.z - player.z];
      const isClose = target === fight && Math.hypot(dx, dz) < 1.7 + sizeOf(fight) * 1.2;
      const isBackingOff = isClose && fight.stunnedFor > 0;
      const way = isBackingOff ? { x: -dx, z: -dz } : { x: dx, z: isInRing && !isClose ? dz + 3 : dz };
      step(game, isTrying ? { ...way, use: false, ladle: isClose } : still, DT, world, half);
      const now = stepFight(fight, game, world, DT, half).map(({ type }) => type);
      events.push(...now);
      if (now.some((type) => type === "beaten" || type === "nightBus" || type === "ranAway")) break;
    }
    return { events, game };
  };

  it("can be beaten with three jugs and then some ketchup", () => {
    const { events } = play(true);
    expect(events.filter((type) => type === "poured")).toHaveLength(JUGS_NEEDED);
    expect(events.at(-1)).toBe("beaten");
    expect(events.indexOf("ketchup")).toBeGreaterThan(events.lastIndexOf("poured"));
  });

  it("puts him on the night bus if he just stands there", () => {
    expect(play(false).events.at(-1)).toBe("nightBus");
  });

  it("gives up if he legs it", () => {
    const game = createGame({ ...world, start: { x: 189, z: 72 } });
    expect(stepFight(startFight(), game, world, DT, half)).toEqual([{ type: "ranAway" }]);
  });

  it("is good for his reputation", () => {
    const deeds = { eatenAt: [], stamps: {}, debatesWon: 0 };
    const quest = { stage: "new", hasPotato: false } as const;
    expect(reputationOf({ ...deeds, tar: { stage: "set", jugs: [] } }, quest)).toBe(reputationOf(deeds, quest) + 10);
  });
});
