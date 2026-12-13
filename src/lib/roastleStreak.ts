import { kv } from "./kv";

export type StreakState = {
  lastPlayedDay: string | null;
  currentStreak: number;
};

const MS_PER_DAY = 86_400_000;
const KEY_PREFIX = "roastle:streak:";

function toDayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function daysBetween(fromDay: string, toDay: string): number {
  const diff = Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`);
  return Math.round(diff / MS_PER_DAY);
}

// Playing again on the same day is a no-op, the next day increments, and any bigger
// gap (or a first-ever play) resets the streak to 1.
export function updateStreak(state: StreakState, now: Date): StreakState {
  const today = toDayString(now);

  if (state.lastPlayedDay === today) {
    return state;
  }

  if (state.lastPlayedDay !== null && daysBetween(state.lastPlayedDay, today) === 1) {
    return { lastPlayedDay: today, currentStreak: state.currentStreak + 1 };
  }

  return { lastPlayedDay: today, currentStreak: 1 };
}

export async function getStreak(playerId: string): Promise<StreakState> {
  const stored = await kv.get<StreakState>(`${KEY_PREFIX}${playerId}`);
  return stored ?? { lastPlayedDay: null, currentStreak: 0 };
}

export async function saveStreak(playerId: string, state: StreakState): Promise<void> {
  await kv.set(`${KEY_PREFIX}${playerId}`, state);
}

export async function recordPlay(playerId: string, now: Date = new Date()): Promise<StreakState> {
  const current = await getStreak(playerId);
  const updated = updateStreak(current, now);
  await saveStreak(playerId, updated);
  return updated;
}
