// Anita Basting's walking lesson: to the far end of Old Compton Street and back, without stopping.
// No graphics in here, so all of it can be tested.
import type { Interactable, Point } from "./camden";
import type { Game } from "./sim";

export const ANITA: Interactable = { id: "anita", x: 77, z: 255, label: "Anita Basting", verb: "Talk" };
/** Past here he can turn round. */
export const FAR_END = 121;
/** Walking straight there and back takes about fourteen. */
export const STRUT_SECONDS = 20;
export const STRUT_PAY = 15;
/** Any longer than this and he's a bollard. */
const LONGEST_STOP = 0.8;
/** To get his thumb back on the controls once she has finished talking. */
const HEAD_START = 2;
const BACK_WITHIN = 5;

export type Strut = { left: number; stillFor: number; hasTurned: boolean };
export type StrutEvent = "turned" | "stopped" | "late" | "done";

export const startStrut = (): Strut => ({ left: STRUT_SECONDS, stillFor: -HEAD_START, hasTurned: false });

/** Runs after step. */
export const stepStrut = (strut: Strut, { player }: { player: Point & Pick<Game["player"], "moving"> }, dt: number): StrutEvent | null => {
  strut.left = Math.max(0, strut.left - dt);
  strut.stillFor = player.moving ? 0 : strut.stillFor + dt;
  if (strut.stillFor > LONGEST_STOP) return "stopped";
  if (strut.left === 0) return "late";
  if (!strut.hasTurned && player.x > FAR_END) {
    strut.hasTurned = true;
    return "turned";
  }
  return strut.hasTurned && Math.hypot(player.x - ANITA.x, player.z - ANITA.z) < BACK_WITHIN ? "done" : null;
};
