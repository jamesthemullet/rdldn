import { describe, expect, it } from "vitest";
import { type Crowd, createCrowd, createStanders } from "./crowd";
import { CHATS, EVENT_MUTTERINGS, LOCAL_MUTTERINGS, type Locality, MUTTERINGS, SOHO_LINES } from "./dialogue";
import { createOverheard, localityOf, type Overheard, parseSaid, stepOverheard } from "./overheard";

const { christmas = [], halloween = [] } = EVENT_MUTTERINGS;
/** On a back street, where nobody has anything local to say. */
const player = { x: 33, z: -20 };
const first = () => 0;
const near = () => ({ ...createCrowd()[0], x: 35, z: -20 });
const far = () => ({ ...createCrowd()[1], x: 35, z: 0 });
const listen = (heard: Overheard, crowd: Crowd, seconds: number, at = player, eventLines: string[] | null = null) => {
  const lines: string[] = [];
  let last = heard.now;
  for (let i = 0; i < seconds * 10; i += 1) {
    stepOverheard(heard, crowd, at, 0.1, eventLines, first);
    if (heard.now && heard.now !== last) lines.push(heard.now.line);
    last = heard.now;
  }
  return lines;
};

describe("overhearing people", () => {
  it("only hears people nearby", () => {
    expect(listen(createOverheard(), [far()], 60)).toEqual([]);
    expect(listen(createOverheard(), [far(), near()], 5)).toHaveLength(1);
  });

  it("leaves some peace and quiet between lines", () => {
    const heard = createOverheard();
    const crowd = [near()];
    listen(heard, crowd, 7);
    expect(heard.now).toBeNull();
    expect(heard.quietFor).toBeGreaterThan(0);
  });

  it("says everything once before repeating anything", () => {
    const lines = listen(createOverheard(), [near()], MUTTERINGS.length * 8);
    expect(new Set(lines.slice(0, MUTTERINGS.length)).size).toBe(MUTTERINGS.length);
  });

  it("remembers what he has heard next time he plays", () => {
    const before = createOverheard();
    const lines = listen(before, [near()], 80);
    const after = createOverheard(parseSaid(JSON.stringify(before.said)));
    const more = listen(after, [near()], 80);
    expect(more.filter((line) => lines.includes(line))).toEqual([]);
  });

  it("starts again with what he heard longest ago", () => {
    const heard = createOverheard(MUTTERINGS);
    expect(listen(heard, [near()], 5)).toEqual([MUTTERINGS[0]]);
    expect(heard.said.at(-1)).toBe(MUTTERINGS[0]);
    expect(heard.said).toHaveLength(MUTTERINGS.length);
  });

  it("ignores a broken save", () => {
    for (const saved of [null, "nope", "{}", "[1, null]"]) expect(parseSaid(saved)).toEqual([]);
  });

  it("hears both sides of a chat, from the right people", () => {
    const [a, b] = [near(), { ...near(), x: 36.2 }];
    a.friend = b;
    b.friend = a;
    const heard = createOverheard();
    listen(heard, [a, b], 3.5);
    expect(heard.now).toMatchObject({ speaker: a, line: CHATS[0][0] });
    listen(heard, [a, b], 3);
    expect(heard.now).toMatchObject({ speaker: b, line: CHATS[0][1] });
  });

  it("only talks about an event while it's on", () => {
    const heard = createOverheard();
    expect(christmas).toContain(listen(heard, [near()], 4, player, christmas)[0]);
    expect(halloween).toContain(listen(heard, [near()], 12, player, halloween)[0]);
    expect(MUTTERINGS).toContain(listen(createOverheard(), [near()], 4)[0]);
  });

  it.each<[Locality, number, number]>([
    ["market", -11, -9.5],
    ["canal", 3, 0],
    ["high-street", 3, 23],
    ["primrose-hill", -64, -20],
    ["regents-park", -58, 12],
    ["regents-park", -58, 96],
    ["zoo", -58, 56],
    ["baker-street", -46, 140],
    ["heath", -30, -56],
    ["soho", 96, 250],
    ["kentish-town", 67, -30],
    ["harrow", -406, -250],
  ])("hears local talk in %s", (id, x, z) => {
    expect(localityOf({ x, z })).toBe(id);
    const lines = listen(createOverheard(), [{ ...near(), x, z }], 60, { x, z });
    expect(LOCAL_MUTTERINGS[id]).toEqual(expect.arrayContaining([lines[0], lines[1]]));
    expect(lines[0]).not.toBe(lines[1]);
  });

  it("hears both of a pair stood about by the market", () => {
    const standers = createStanders();
    const lines = listen(createOverheard(), standers, 9, { x: 24, z: 16 });
    expect(lines).toEqual(CHATS[0]);
  });

  it("stops listening when he walks off", () => {
    const heard = createOverheard();
    const crowd = [near()];
    listen(heard, crowd, 3.5);
    expect(heard.now).not.toBeNull();
    listen(heard, crowd, 0.1, { x: 33, z: -5 });
    expect(heard.now).toBeNull();
  });

  it("keeps every line short enough for a speech bubble", () => {
    const soho = Object.values(SOHO_LINES).flatMap(({ mutterings, chats }) => [...mutterings, ...chats.flat()]);
    for (const line of [...soho, ...MUTTERINGS, ...Object.values(LOCAL_MUTTERINGS).flat(), ...Object.values(EVENT_MUTTERINGS).flat(), ...CHATS.flat()]) expect(line.length).toBeLessThan(75);
  });
});
