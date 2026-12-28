// How far he has got with the Black Gravy, and the jugs of proper gravy that it takes to thin it down.
// This is the part that's saved. What it does to him is in black-gravy.ts, and its words are in dialogue.ts.
import { PUBS, type Pub } from "./pubs";

/** The roast that sets it off: 1.60, and it has read the review. */
export const TAR_PUB = "islington-town-house";
export const JUGS_NEEDED = 3;
/** Anything under an 8 would only annoy it. */
const GOOD_GRAVY = 8;
export type JugArea = NonNullable<Pub["area"]> | "camden";
const AREAS: JugArea[] = ["camden", "soho", "notting-hill", "kings-cross"];

/** Asleep until he eats there, loose until he beats it, and then it's a very good road. */
export type Tar = { stage: "asleep" | "loose" | "set"; jugs: JugArea[] };
export const createTar = (): Tar => ({ stage: "asleep", jugs: [] });

const areaOf = ({ area }: Pub): JugArea => area ?? "camden";
/** Which area's jug this pub would give him, or null if it wouldn't. One from each, so he has to go right across London. */
export const jugFrom = ({ stage, jugs }: Tar, eatenAt: string[], pub: Pub): JugArea | null => {
  if (stage !== "loose" || jugs.length >= JUGS_NEEDED || !pub.roast || pub.roast.score < GOOD_GRAVY) return null;
  return eatenAt.includes(pub.id) && !jugs.includes(areaOf(pub)) ? areaOf(pub) : null;
};
export const areasLeft = ({ jugs }: Tar) => AREAS.filter((area) => !jugs.includes(area));
/** Whether he could fill a jug in this area without having to eat another roast first. */
export const canFillIn = (area: JugArea, eatenAt: string[]) =>
  PUBS.some((pub) => areaOf(pub) === area && jugFrom({ stage: "loose", jugs: [] }, eatenAt, pub) !== null);

/** Anything damaged goes back to sleep, so the worst that can happen is that it gets up again. */
export const parseTar = (data: unknown): Tar => {
  if (typeof data !== "object" || data === null) return createTar();
  const { stage, jugs } = data as Partial<Record<keyof Tar, unknown>>;
  if (stage !== "loose" && stage !== "set") return createTar();
  return { stage, jugs: Array.isArray(jugs) ? AREAS.filter((area) => jugs.includes(area)).slice(0, JUGS_NEEDED) : [] };
};
