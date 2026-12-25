// Fewer people on phones that can't keep up. It watches how fast the game is really running,
// because guessing from the make of the phone gets it wrong.

/** From a full street down to the quietest it gets. */
export const CROWD_SIZES = [48, 32, 20, 10];
const SLOWEST_FPS = 45;
const WINDOW_SECONDS = 3;
/** One slow patch might be anything. Two in a row is a slow phone. */
const SLOW_WINDOWS = 2;
/** A gap this long means the game was paused or in the background. */
const PAUSED_SECONDS = 0.5;

export type Pace = { size: number; seconds: number; frames: number; slowWindows: number };

export const createPace = (): Pace => ({ size: CROWD_SIZES[0], seconds: 0, frames: 0, slowWindows: 0 });

/** Call once for every frame drawn, with the real time it took. */
export const watchPace = (pace: Pace, seconds: number) => {
  if (seconds > PAUSED_SECONDS) {
    Object.assign(pace, { seconds: 0, frames: 0 });
    return;
  }
  pace.seconds += seconds;
  pace.frames += 1;
  if (pace.seconds < WINDOW_SECONDS) return;
  pace.slowWindows = pace.frames / pace.seconds < SLOWEST_FPS ? pace.slowWindows + 1 : 0;
  Object.assign(pace, { seconds: 0, frames: 0 });
  if (pace.slowWindows < SLOW_WINDOWS) return;
  pace.slowWindows = 0;
  pace.size = CROWD_SIZES.find((size) => size < pace.size) ?? pace.size;
};
