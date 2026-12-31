// Red phone boxes, all over London. Every new area needs at least one: phone-boxes.test.ts checks.
// What's in them is PHONE_BOX_WORDS in dialogue.ts.
import type { Block, Interactable, Point } from "./camden";

export const PHONE_BOXES: Point[] = [
  // Camden.
  [6, 22.5], [-6, -22], [-22, -36.5], [24.5, -36.5], [-63, 12],
  // Kentish Town.
  [82, -16.6],
  // Harrow on the Hill.
  [-391.5, -271],
  // Hampstead Road.
  [6, 80], [45, 144],
  // Soho.
  [134, 214.3], [73, 250], [104, 295],
  // Oxford Street, Marble Arch and Hyde Park.
  [-10, 206], [-65, 226.5], [-100, 304],
  // Notting Hill.
  [-208, 242], [-170.5, 293], [-239, 273],
  // King's Cross.
  [168, 27], [211, 64.5], [150, 101.5],
  // Islington.
  [263, 65.5], [287, 25.5], [330, 36],
  // Regent's Park and Baker Street.
  [-54, 72], [-48, 147],
].map(([x, z]) => ({ x, z }));
export const PHONE_BOX_SOLIDS: Block[] = PHONE_BOXES.map(({ x, z }) => ({ x, z, w: 1, d: 1 }));
const PREFIX = "phone-box-";
export const PHONE_BOX_DOORS: Interactable[] = PHONE_BOXES.map(({ x, z }, i) => ({ id: `${PREFIX}${i}`, x, z: z + 1.2, label: "A phone box", verb: "Go in" }));
export const isPhoneBox = (id: string) => id.startsWith(PREFIX);
