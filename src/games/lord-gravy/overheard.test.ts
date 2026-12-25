import { describe, expect, it } from "vitest";
import { type Crowd, createCrowd, createStanders } from "./crowd";
import { CHATS, EVENT_MUTTERINGS, MUTTERINGS } from "./dialogue";
import { createOverheard, type Overheard, stepOverheard } from "./overheard";

const { christmas = [], halloween = [] } = EVENT_MUTTERINGS;
const player = { x: 0, z: 0 };
const first = () => 0;
const near = () => ({ ...createCrowd()[0], x: 2, z: 0 });
const far = () => ({ ...createCrowd()[1], x: 2, z: 20 });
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

  it("hears both sides of a chat, from the right people", () => {
    const [a, b] = [near(), { ...near(), x: 3.2 }];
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
    listen(heard, crowd, 0.1, { x: 0, z: 15 });
    expect(heard.now).toBeNull();
  });

  it("keeps every line short enough for a speech bubble", () => {
    for (const line of [...MUTTERINGS, ...Object.values(EVENT_MUTTERINGS).flat(), ...CHATS.flat()]) expect(line.length).toBeLessThan(75);
  });
});
