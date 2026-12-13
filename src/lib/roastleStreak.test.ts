import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("./kv", () => ({
  kv: {
    get: vi.fn(),
    set: vi.fn(),
  },
}));

import { kv } from "./kv";
import { getStreak, recordPlay, type StreakState, saveStreak, updateStreak } from "./roastleStreak";

describe("updateStreak", () => {
  test("starts a new streak at 1 when there is no previous play", () => {
    const state: StreakState = { lastPlayedDay: null, currentStreak: 0 };
    const result = updateStreak(state, new Date("2026-01-05T10:00:00Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-05", currentStreak: 1 });
  });

  test("is a no-op when played again on the same day", () => {
    const state: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 3 };
    const result = updateStreak(state, new Date("2026-01-05T23:00:00Z"));

    expect(result).toEqual(state);
  });

  test("increments the streak when played the next calendar day", () => {
    const state: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 3 };
    const result = updateStreak(state, new Date("2026-01-06T01:00:00Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-06", currentStreak: 4 });
  });

  test("resets the streak to 1 when a day is missed", () => {
    const state: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 3 };
    const result = updateStreak(state, new Date("2026-01-07T10:00:00Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-07", currentStreak: 1 });
  });

  test("resets the streak to 1 after a long gap", () => {
    const state: StreakState = { lastPlayedDay: "2025-12-01", currentStreak: 10 };
    const result = updateStreak(state, new Date("2026-01-05T10:00:00Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-05", currentStreak: 1 });
  });

  test("treats dates purely by calendar day, ignoring time of day", () => {
    const state: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 1 };
    const result = updateStreak(state, new Date("2026-01-06T00:00:01Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-06", currentStreak: 2 });
  });
});

describe("getStreak", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns the stored streak for a known player", async () => {
    const stored: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 3 };
    vi.mocked(kv.get).mockResolvedValue(stored);

    const result = await getStreak("player-1");

    expect(kv.get).toHaveBeenCalledWith("roastle:streak:player-1");
    expect(result).toEqual(stored);
  });

  test("returns a zeroed streak when nothing is stored yet", async () => {
    vi.mocked(kv.get).mockResolvedValue(null);

    const result = await getStreak("player-new");

    expect(result).toEqual({ lastPlayedDay: null, currentStreak: 0 });
  });
});

describe("saveStreak", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("writes the streak under the player's key", async () => {
    const state: StreakState = { lastPlayedDay: "2026-01-05", currentStreak: 3 };

    await saveStreak("player-1", state);

    expect(kv.set).toHaveBeenCalledWith("roastle:streak:player-1", state);
  });
});

describe("recordPlay", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("loads, updates and persists the streak for a player's play", async () => {
    vi.mocked(kv.get).mockResolvedValue({ lastPlayedDay: "2026-01-05", currentStreak: 3 });

    const result = await recordPlay("player-1", new Date("2026-01-06T10:00:00Z"));

    expect(result).toEqual({ lastPlayedDay: "2026-01-06", currentStreak: 4 });
    expect(kv.set).toHaveBeenCalledWith("roastle:streak:player-1", result);
  });

  test("defaults to the current time when none is given", async () => {
    vi.mocked(kv.get).mockResolvedValue(null);

    const result = await recordPlay("player-1");

    expect(result.currentStreak).toBe(1);
    expect(result.lastPlayedDay).toBe(new Date().toISOString().slice(0, 10));
  });
});
