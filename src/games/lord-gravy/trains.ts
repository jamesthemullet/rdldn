// The Tube, between areas where he has had a roast. The board on the screen is in tube-board.ts.
import type { Interactable, Point } from "./camden";
import { isUndercover } from "./mission";
import { PUBS, type Pub } from "./pubs";
import type { Game } from "./sim";

export const TUBE_FARE = 2;

type Line = "Northern" | "Victoria" | "Central" | "Circle" | "Bakerloo" | "Metropolitan";
export type StationId = "camden-town" | "kentish-town" | "warren-street" | "oxford-circus" | "notting-hill-gate" | "st-pancras" | "baker-street" | "harrow";
/** Where he stands to go in, and the area it's in, if he has to have had a roast there first. */
export type Station = Point & { id: StationId; name: string; area?: Pub["area"]; /** Busy enough to need somebody shouting on the escalators. */ isBusy?: boolean };
export const STATIONS: Record<StationId, Station> = {
  "camden-town": { id: "camden-town", name: "Camden Town", x: 12, z: 32.5 },
  "kentish-town": { id: "kentish-town", name: "Kentish Town", area: "kentish-town", x: 78, z: -62 },
  "warren-street": { id: "warren-street", name: "Warren Street", x: 81.2, z: 156 },
  "oxford-circus": { id: "oxford-circus", name: "Oxford Circus", area: "soho", x: 40, z: 205.6, isBusy: true },
  "notting-hill-gate": { id: "notting-hill-gate", name: "Notting Hill Gate", area: "notting-hill", x: -185, z: 292 },
  "st-pancras": { id: "st-pancras", name: "King’s Cross St Pancras", area: "kings-cross", x: 170, z: 112.1, isBusy: true },
  "baker-street": { id: "baker-street", name: "Baker Street", area: "baker-street", x: -71, z: 155.8 },
  // Always open, because he can't walk there to have a roast first.
  harrow: { id: "harrow", name: "Harrow-on-the-Hill", x: -394.5, z: -287 },
};
/** The way into one, for the list of things he can use. */
export const wayIn = (id: StationId): Interactable => ({ id, x: STATIONS[id].x, z: STATIONS[id].z, label: `${STATIONS[id].name} station`, verb: "Go in" });
export const isStation = (id: string): id is StationId => id in STATIONS;

/** As on the real map. The lines are in order from the first station to the second. */
const ROUTES: { between: [StationId, StationId]; lines: Line[]; change?: string }[] = [
  { between: ["camden-town", "kentish-town"], lines: ["Northern"] },
  { between: ["kentish-town", "warren-street"], lines: ["Northern"] },
  { between: ["kentish-town", "oxford-circus"], lines: ["Northern", "Victoria"], change: "Warren Street" },
  { between: ["kentish-town", "notting-hill-gate"], lines: ["Northern", "Central"], change: "Tottenham Court Road" },
  { between: ["kentish-town", "st-pancras"], lines: ["Northern"] },
  { between: ["kentish-town", "baker-street"], lines: ["Northern", "Circle"], change: "King’s Cross St Pancras" },
  { between: ["camden-town", "warren-street"], lines: ["Northern"] },
  { between: ["warren-street", "oxford-circus"], lines: ["Victoria"] },
  { between: ["warren-street", "notting-hill-gate"], lines: ["Victoria", "Central"], change: "Oxford Circus" },
  { between: ["warren-street", "st-pancras"], lines: ["Victoria"] },
  { between: ["warren-street", "baker-street"], lines: ["Victoria", "Bakerloo"], change: "Oxford Circus" },
  { between: ["camden-town", "oxford-circus"], lines: ["Northern", "Victoria"], change: "Warren Street" },
  { between: ["camden-town", "notting-hill-gate"], lines: ["Northern", "Central"], change: "Tottenham Court Road" },
  { between: ["oxford-circus", "notting-hill-gate"], lines: ["Central"] },
  { between: ["camden-town", "st-pancras"], lines: ["Northern"] },
  { between: ["oxford-circus", "st-pancras"], lines: ["Victoria"] },
  { between: ["notting-hill-gate", "st-pancras"], lines: ["Circle"] },
  { between: ["camden-town", "baker-street"], lines: ["Northern", "Circle"], change: "King’s Cross St Pancras" },
  { between: ["oxford-circus", "baker-street"], lines: ["Bakerloo"] },
  { between: ["notting-hill-gate", "baker-street"], lines: ["Circle"] },
  { between: ["st-pancras", "baker-street"], lines: ["Circle"] },
  { between: ["camden-town", "harrow"], lines: ["Northern", "Metropolitan"], change: "King’s Cross St Pancras" },
  { between: ["kentish-town", "harrow"], lines: ["Northern", "Metropolitan"], change: "King’s Cross St Pancras" },
  { between: ["warren-street", "harrow"], lines: ["Victoria", "Metropolitan"], change: "King’s Cross St Pancras" },
  { between: ["oxford-circus", "harrow"], lines: ["Bakerloo", "Metropolitan"], change: "Baker Street" },
  { between: ["notting-hill-gate", "harrow"], lines: ["Circle", "Metropolitan"], change: "Baker Street" },
  { between: ["st-pancras", "harrow"], lines: ["Metropolitan"] },
  { between: ["baker-street", "harrow"], lines: ["Metropolitan"] },
];
export type Trip = { to: Station; lines: Line[]; change?: string };
export const tripsFrom = (from: StationId): Trip[] =>
  ROUTES.flatMap(({ between: [a, b], lines, change }) => {
    if (a === from) return [{ to: STATIONS[b], lines, change }];
    return b === from ? [{ to: STATIONS[a], lines: [...lines].reverse(), change }] : [];
  });

/** A station opens once he has had a roast in its area. Camden's always is, so that he can get home, and so is Warren Street, which has nowhere to eat, and Harrow, which he can't walk to. Baker Street's is when he has a job to do there. */
export const isStationOpen = ({ eatenAt, mission }: Pick<Game, "eatenAt"> & Partial<Pick<Game, "mission">>, { id, area }: Station) =>
  !area ||
  (id === "baker-street" && isUndercover({ mission })) || PUBS.some((pub) => pub.area === area && eatenAt.includes(pub.id));

/** What it costs him to get on here. Nothing from Harrow if he's skint, or he would have to live there. */
export const fareFrom = (from: StationId, { money }: Pick<Game, "money">) => (from === "harrow" && money < TUBE_FARE ? 0 : TUBE_FARE);
/** Pays, and gets off outside the other one. Returns whether he went. */
export const travel = (game: Game, to: Station, fare = TUBE_FARE) => {
  if (game.money < fare || !isStationOpen(game, to)) return false;
  game.money -= fare;
  // Not allowed on the train.
  game.bikeFor = 0;
  Object.assign(game.player, { x: to.x, z: to.z + 0.6, facing: 0, push: { x: 0, z: 0 } });
  return true;
};
