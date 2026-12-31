import * as THREE from "three";
import { MAX_CARRIED } from "./glasses";
import { SCHOOL } from "./mission";
import { ball, box, copies, makeSign, paint, part, type Vec } from "./models";
import { BAR_STAFF, PUB_PEOPLE, SHIFT_PEOPLE } from "./people";
import { makePerson } from "./person-model";
import { BAR, DOORMAT, ROOM, TABLES } from "./room";
import { BESIDE_DOORWAY, DOORWAY, NEXT_DOOR, roomMiddle, SCHOOL_ROOMS } from "./school";
import { DINNER_TABLE, EXTRA_TABLE, PEOPLE_SPOTS, WALL_SPOT } from "./visit";

const glassShape = new THREE.CylinderGeometry(0.16, 0.12, 0.42, 8);
const glassPaint = new THREE.MeshLambertMaterial({ color: "#f3c65a", emissive: "#4a3208" });

type Look = {
  wall: string;
  panel: string;
  floor: string;
  picture: string;
  gravy: string;
  /** The Lock Tavern served wedges. */
  wedges?: boolean;
  /** The Bull & Last served pork belly and greens, with small, sad potatoes, under a stag. */
  pork?: boolean;
  /** York & Albany's roast potatoes were baked. */
  baked?: boolean;
  /** Ember Yard is Spanish, so there wasn't one. */
  noYorkshire?: boolean;
  /** Temper served dauphinoise instead of roast potatoes. */
  dauphinoise?: boolean;
  /** And there was chorizo. */
  chorizo?: boolean;
  /** The Duke of Wellington's one ball of stuffing. */
  stuffing?: boolean;
  /** The Hillgate, and the only time he has ever had the vegetarian option. */
  wellington?: boolean;
  /** Drake & Morgan gave him eight potatoes, for some reason. */
  heap?: boolean;
  /** Bar & Block's plates were very small, and came on a tray. */
  tray?: boolean;
  /** And, when he went back, the only good bit. */
  pigs?: boolean;
  /** The Baring's was burnt on top. */
  burnt?: boolean;
  /** The Tamil Crown's was a roti. */
  roti?: boolean;
  /** The Old Queen's Head: garlic alioli, and one pea that shouldn't have been there. */
  alioli?: boolean;
  /** London Business School hid a salad on it, and served the Yorkshire pudding the wrong way up. */
  salad?: boolean;
  upsideDown?: boolean;
  /** Strung along the back wall. */
  bunting?: boolean;
  neon?: string;
  /** The colours of the meat and the vegetable, where they aren't beef and a carrot. */
  meat?: string;
  veg?: string;
  /** Old-school wallpaper, or panelling most of the way up. */
  stripes?: string;
  tallPanels?: boolean;
};
const LOOKS: Record<string, Look> = {
  "spread-eagle": {
    wall: "#7a3a34",
    panel: "#5a2a20",
    floor: "#9c6b3e",
    picture: "#d2372f",
    gravy: "#8a3f1c",
    // Chicken and curly kale.
    meat: "#d9a860",
    veg: "#3f7a35",
  },
  "lock-tavern": {
    wall: "#3a3a46",
    panel: "#24242c",
    floor: "#6b5240",
    picture: "#e95fa8",
    gravy: "#b9a58a",
    wedges: true,
  },
  enterprise: {
    wall: "#b58a4a",
    panel: "#6b3e1f",
    floor: "#a8784a",
    picture: "#f4efe4",
    gravy: "#5b2c12",
    stripes: "#c9a062",
  },
  "lord-southampton": {
    wall: "#1f5a40",
    panel: "#6b3e1f",
    floor: "#8a5c33",
    picture: "#8a5530",
    gravy: "#5b2c12",
    tallPanels: true,
  },
  "bull-and-last": {
    wall: "#3b566b",
    panel: "#2c3d4f",
    floor: "#a57a4c",
    picture: "#e8dcc0",
    gravy: "#8f5a30",
    pork: true,
    meat: "#e6bd96",
    veg: "#3f7a35",
  },
  "michael-nadra": {
    wall: "#4a4250",
    panel: "#2b2530",
    floor: "#5a4636",
    // The darkest corner in London.
    picture: "#120e16",
    gravy: "#4a1420",
    meat: "#ecd3a4",
  },
  guanabana: {
    wall: "#eba83e",
    panel: "#2a8a7a",
    floor: "#c98a52",
    picture: "#3aa0d0",
    gravy: "#8a3a12",
    wedges: true,
    meat: "#7a4030",
    veg: "#ecc540",
  },
  "york-albany": {
    wall: "#e4e6da",
    panel: "#93a08f",
    floor: "#a5825a",
    // England are playing.
    picture: "#3a9a45",
    gravy: "#5a2420",
    baked: true,
  },
  devonshire: { wall: "#5a3a2a", panel: "#3a2417", floor: "#8a5c33", picture: "#e8dcc0", gravy: "#4a1c10", meat: "#b0504a", veg: "#a8c07a", tallPanels: true },
  // Brick, painted white a while ago.
  "blacklock-soho": { wall: "#dcd8d0", panel: "#6b4a30", floor: "#5a4a40", picture: "#20242a", gravy: "#5b2c12", meat: "#a8504a" },
  sussex: { wall: "#4a6a5a", panel: "#2f4a3a", floor: "#a8784a", picture: "#f4efe4", gravy: "#4a2210", meat: "#e6bd96", veg: "#5f9a45" },
  "ember-yard": { wall: "#6a3a2a", panel: "#2b2530", floor: "#6b5240", picture: "#d9652f", gravy: "#5a1c1c", meat: "#d9a860", veg: "#7f9a4a", noYorkshire: true, chorizo: true },
  // Mustard yellow.
  lescargot: { wall: "#d9a82f", panel: "#8a5a20", floor: "#7a4a2c", picture: "#f7f3ea", gravy: "#a8401f", veg: "#7fae55" },
  // A dark basement with a fire in the middle.
  temper: { wall: "#2e2a2c", panel: "#4a2a1c", floor: "#4a3a30", picture: "#e0702a", gravy: "#3f1a0c", meat: "#7a3a24", veg: "#e0b83a", dauphinoise: true },
  // Bare brick at the front.
  "ganton-arms": { wall: "#a8c4d4", panel: "#a5553a", floor: "#8a6540", picture: "#24405a", gravy: "#4a2a12", pork: true, veg: "#6f9a4a" },
  "cafe-kitty": { wall: "#c98a9a", panel: "#7a2f4a", floor: "#6a4630", picture: "#f4d9a0", gravy: "#9a6a4a", meat: "#a84a44", veg: "#4f7a3a" },
  // Bright and modern.
  "duke-of-wellington": { wall: "#eee6d2", panel: "#22344f", floor: "#b98a58", picture: "#2a5ad0", gravy: "#6b3a1a", meat: "#ecd3a4", veg: "#8a1f4a", stuffing: true },
  "mall-tavern": { wall: "#5a4a48", panel: "#2b2530", floor: "#6b5240", picture: "#e95fa8", gravy: "#3a1a0a", meat: "#8a3f34", veg: "#e8d8a0", neon: "#ff6ac0" },
  "cock-and-bottle": { wall: "#c9a86a", panel: "#5a2a20", floor: "#8a5c33", picture: "#2a4a8a", gravy: "#5a3a18", meat: "#9a5a48", veg: "#3f8a35", tallPanels: true, bunting: true },
  "prince-bonaparte": { wall: "#7a8088", panel: "#3a2a3a", floor: "#a8784a", picture: "#f7f3ea", gravy: "#5a1c1c", meat: "#a84a44", veg: "#7a2a5a" },
  // The carrot was the best thing on the plate, so it's the usual orange.
  hillgate: { wall: "#dfe8e6", panel: "#2f5a6a", floor: "#a57a4c", picture: "#f4efe4", gravy: "#a8794a", wellington: true },
  // Chicken that has never seen a hot pan, red cabbage and gravy like they do up north.
  "lion-and-unicorn": { wall: "#7a3038", panel: "#4a2a1c", floor: "#8a5c33", picture: "#5ab0d8", gravy: "#3f1c0c", meat: "#ecd9b8", veg: "#7a2a5a", pigs: true },
  // Exposed brick, pork belly, a lot of kale and hot water.
  oxford: { wall: "#a8583f", panel: "#4a5a66", floor: "#a57a4c", picture: "#e8dcc0", gravy: "#d8c4a4", pork: true, meat: "#e6bd96", veg: "#2f6a35", stripes: "#96492f" },
  // The same room after two chefs, a lot of dark wood and some green paint.
  parakeet: { wall: "#3a2418", panel: "#2f5a44", floor: "#5a3e2a", picture: "#7ac05a", gravy: "#a8794a", meat: "#a8504a", veg: "#5a8a3a", neon: "#ffc86a", tallPanels: true },
  // Swede, broccoli and something you could rinse a cup with.
  "junction-tavern": { wall: "#5f7a82", panel: "#3a2a1e", floor: "#a8784a", picture: "#f7f3ea", gravy: "#c9ad88", meat: "#8a5a48", veg: "#4f8a3a", burnt: true },
  // Red cabbage, a cremated Yorkshire and a lot of clocks.
  castle: { wall: "#8a4a38", panel: "#3a2418", floor: "#7a5030", picture: "#f4efe4", gravy: "#4a1a14", meat: "#b0605a", veg: "#7a2a5a", burnt: true, tallPanels: true },
  // Chicken, with two other meats on top of it.
  "white-horse": { wall: "#dfe3d8", panel: "#2f4238", floor: "#b08a5c", picture: "#c8302a", gravy: "#7a4a24", meat: "#ecd9b0", veg: "#8ab85a", pigs: true, stuffing: true },
  rotunda: { wall: "#d5dcd8", panel: "#3a5a66", floor: "#b08a5c", picture: "#a8433f", gravy: "#4a1a14", meat: "#d07a74", veg: "#3f7a35" },
  // Sugarsnap peas, which is as close as he has ever let one get.
  harrison: { wall: "#7a4a38", panel: "#1f3a30", floor: "#8a5c33", picture: "#f0d060", gravy: "#5f4a1c", meat: "#8a5040", veg: "#6fb04a", tallPanels: true },
  "drake-and-morgan": { wall: "#3f5450", panel: "#2a3a3a", floor: "#9a7a5a", picture: "#e8dcc0", gravy: "#b08a5a", meat: "#ead0a0", veg: "#3f6a35", neon: "#ffb870", heap: true },
  "bar-and-block": { wall: "#c8bfb0", panel: "#4a4a50", floor: "#8a6a4c", picture: "#dfe8f4", gravy: "#a87a50", meat: "#a8504a", tray: true },
  "old-queens-head": { wall: "#6a5a70", panel: "#3a2a3a", floor: "#8a6240", picture: "#c98a4a", gravy: "#7a4a24", meat: "#ead3a4", veg: "#3f6a35", alioli: true, stripes: "#5c4d62" },
  // The gravy really was that colour.
  "islington-town-house": { wall: "#8a8f9a", panel: "#26262c", floor: "#6b4a30", picture: "#3a9a45", gravy: "#0c0908", pork: true, veg: "#c9702a" },
  baring: { wall: "#f2efe6", panel: "#2f4a44", floor: "#c9a878", picture: "#e8e2d4", gravy: "#4a2412", meat: "#b04a4a", veg: "#9ab85a", burnt: true },
  "tamil-crown": { wall: "#d9a05a", panel: "#7a2f1a", floor: "#8a5c33", picture: "#3a7a5a", gravy: "#c9742a", meat: "#8a4a30", veg: "#8a2f6a", noYorkshire: true, roti: true },
  "london-business-school": { wall: "#e8eaee", panel: "#24344f", floor: "#a8aab0", picture: "#c8402f", gravy: "#9a7450", meat: "#c0605a", veg: "#c8b83a", salad: true, upsideDown: true },
  "lbs-gym": { wall: "#c8d4dc", panel: "#24344f", floor: "#4a5058", picture: "#f0d060", gravy: "#9a7450" },
  "lbs-shop": { wall: "#f0e8d8", panel: "#7a2a4a", floor: "#b8a890", picture: "#c98a52", gravy: "#9a7450" },
  // The same room, eight years more tired.
  "bar-and-block-2025": { wall: "#9a948a", panel: "#5a5654", floor: "#6f5a46", picture: "#7aa060", gravy: "#9a7448", meat: "#dccfb4", veg: "#b8c890", pigs: true },
  // The same room after a few months of house meetings.
  "york-albany-squat": {
    wall: "#b9a6d0",
    panel: "#d9822f",
    floor: "#8a6f52",
    picture: "#f4efe4",
    gravy: "#5a2420",
  },
};

/** A plate that hints at the score: proper roasties or sad wedges, thick gravy or thin. */
const makeRoast = ({ gravy, wedges, pork, baked, noYorkshire, chorizo, dauphinoise, stuffing, wellington, salad, upsideDown, heap, tray, pigs, burnt, roti, alioli, meat, veg = "#f08a2c" }: Look) => {
  const root = new THREE.Group();
  root.position.set(DINNER_TABLE.x, 0.84, DINNER_TABLE.z);
  root.add(
    part(new THREE.CylinderGeometry(0.72, 0.6, 0.08, 16), paint("#f7f3ea"), [0, 0.04, 0]),
    part(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 16), paint(gravy), [0, 0.09, 0]),
    part(box, paint(meat ?? (wedges ? "#7a6458" : "#8b4a3a")), [0.2, 0.15, 0.2], [0.5, pork ? 0.18 : 0.1, 0.3]),
    ...(noYorkshire ? [] : [part(new THREE.CylinderGeometry(upsideDown ? 0.17 : 0.26, upsideDown ? 0.26 : 0.17, 0.22, 9), paint(wedges ? "#4a3018" : "#d99a3a"), [0.22, 0.24, -0.22])]),
    // Greens instead of a carrot, for anyone having the pork.
    part(box, paint(veg), [-0.05, 0.14, 0.38], [0.4, 0.08, pork ? 0.16 : 0.09])
  );
  if (chorizo) {
    // Where the Yorkshire pudding would have been.
    for (const [x, z] of [[0.1, -0.3], [0.24, -0.2], [0.38, -0.1]]) {
      const slice = part(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 8).rotateX(Math.PI / 2), paint("#c0351f"), [x, 0.19, z]);
      slice.rotation.y = 0.6;
      root.add(slice);
    }
  }
  if (tray) root.add(part(box, paint("#8a5a30"), [0, 0, 0], [1.9, 0.05, 1.3]), ...[-0.92, 0.92].map((x) => part(box, paint("#6b3e1f"), [x, 0.06, 0], [0.08, 0.1, 1.3])));
  if (pork) root.add(part(box, paint("#b8692a"), [0.2, 0.27, 0.2], [0.52, 0.06, 0.32]));
  if (pigs) {
    for (const x of [-0.02, 0.36]) {
      root.add(
        part(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8).rotateZ(Math.PI / 2), paint("#8a4a2a"), [x, 0.2, 0.47]),
        part(new THREE.CylinderGeometry(0.075, 0.075, 0.18, 8).rotateZ(Math.PI / 2), paint("#d9807a"), [x, 0.2, 0.47])
      );
    }
  }
  if (burnt) root.add(part(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 9), paint("#3a2010"), [0.22, 0.35, -0.22]));
  if (roti) {
    const flat = part(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), paint("#e8c890"), [0.24, 0.2, -0.24]);
    flat.rotation.z = 0.25;
    root.add(flat, part(ball, paint("#c98a4a"), [0.3, 0.24, -0.2], [0.07, 0.02, 0.06]), part(ball, paint("#c98a4a"), [0.12, 0.2, -0.32], [0.06, 0.02, 0.05]));
  }
  if (alioli) root.add(part(ball, paint("#fbf6dc"), [0.42, 0.14, 0], [0.18, 0.07, 0.16]), part(ball, paint("#5fae3a"), [-0.32, 0.15, 0.42], [0.06, 0.06, 0.06]));
  if (salad) root.add(...[[-0.12, -0.5], [0.02, -0.46], [0.1, -0.54], [-0.04, -0.56]].map(([x, z], i) => part(ball, paint(i === 2 ? "#d8302a" : "#7fd04a"), [x, 0.18, z], i === 2 ? [0.07, 0.07, 0.07] : [0.12, 0.07, 0.1])));
  if (stuffing) root.add(part(ball, paint("#a8602f"), [0.02, 0.22, 0.42], [0.13, 0.13, 0.13]));
  if (wellington) {
    root.add(
      part(box, paint("#d99a4a"), [0.2, 0.22, 0.2], [0.56, 0.26, 0.34]),
      part(box, paint("#4f7a3a"), [0.2, 0.22, 0.375], [0.46, 0.17, 0.02]),
      part(box, paint("#7a5a44"), [0.2, 0.22, 0.385], [0.36, 0.1, 0.02])
    );
  }
  if (dauphinoise) {
    root.add(
      part(box, paint("#f7f3ea"), [-0.3, 0.17, -0.03], [0.36, 0.16, 0.56]),
      part(box, paint("#ecc870"), [-0.3, 0.25, -0.03], [0.3, 0.04, 0.5])
    );
    return root;
  }
  const potato: Vec = pork ? [0.11, 0.08, 0.1] : baked ? [0.21, 0.15, 0.17] : [0.16, 0.13, 0.14];
  const wedge = new THREE.ConeGeometry(0.14, 0.4, 3).rotateZ(Math.PI / 2);
  const spare = heap ? [[-0.05, 0.05], [-0.52, 0.18], [-0.5, -0.18], [-0.02, -0.42], [-0.12, -0.12]] : [];
  for (const [x, z] of [[-0.35, 0], [-0.25, -0.3], [-0.3, 0.25], ...spare]) {
    root.add(
      wedges
        ? part(wedge, paint("#e9dcb0"), [x, 0.18, z])
        : part(ball, paint(pork || baked ? "#b9904e" : "#e8a83a"), [x, 0.2, z], potato)
    );
  }
  return root;
};

/** Mounted on the wall, looking into the room. */
const makeStag = () => {
  const stag = new THREE.Group();
  stag.position.set(-ROOM.w / 2 + 0.15, 1.75, WALL_SPOT.z);
  const fur = paint("#8a5a32");
  const bone = paint("#efe3c4");
  stag.add(
    part(box, fur, [0.15, -0.15, 0], [0.4, 0.5, 0.34]),
    part(box, fur, [0.42, 0, 0], [0.5, 0.26, 0.26]),
    part(ball, paint("#2a1508"), [0.68, 0, 0], [0.07, 0.08, 0.1])
  );
  for (const side of [-1, 1]) {
    const antler = part(box, bone, [0.2, 0.5, side * 0.3], [0.07, 0.8, 0.07]);
    antler.rotation.x = side * 0.6;
    stag.add(
      antler,
      part(box, bone, [0.32, 0.6, side * 0.36], [0.3, 0.06, 0.06]),
      part(box, bone, [0.2, 0.75, side * 0.66], [0.06, 0.34, 0.06])
    );
  }
  return stag;
};

/** The two bearded gentlemen on The Spread Eagle's poster. */
const makeBeards = () => {
  const poster = new THREE.Group();
  poster.position.set(-ROOM.w / 2 + 0.14, 1.7, WALL_SPOT.z);
  for (const [z, beard] of [[0.26, "#f4efe4"], [-0.26, "#5a4636"]] as const) {
    poster.add(
      part(ball, paint("#eec39a"), [0, 0.16, z], [0.05, 0.2, 0.17]),
      part(ball, paint(beard), [0.02, -0.1, z], [0.06, 0.26, 0.22]),
      part(ball, paint(beard), [0, 0.32, z], [0.05, 0.1, 0.19])
    );
  }
  return poster;
};

/** Longer than anybody's dinner needs. */
const makeFork = () => {
  const fork = new THREE.Group();
  const steel = paint("#dfe3ea");
  fork.add(
    part(box, steel, [0, 0, 0.8], [0.09, 0.07, 1.6]),
    part(box, steel, [0, 0, 1.65], [0.44, 0.07, 0.12]),
    ...[-0.18, 0, 0.18].map((x) => part(box, steel, [x, 0, 2.05], [0.07, 0.07, 0.8]))
  );
  return fork;
};

const makeProp = (...parts: THREE.Object3D[]) => new THREE.Group().add(...parts);
/** What is on the table for each of EXTRAS. */
const EXTRA_PROPS: Record<string, () => THREE.Group> = {
  "spread-eagle": () =>
    makeProp(
      part(box, paint("#8a5a30"), [0, 0.5, 0], [1.2, 1, 0.1]),
      part(box, paint("#20242a"), [0, 0.5, 0.06], [1.04, 0.84, 0.03]),
      ...[0.72, 0.52, 0.32].map((y, i) => part(box, paint("#f4efe4"), [0, y, 0.09], [0.8 - i * 0.18, 0.07, 0.02]))
    ),
  "lock-tavern": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.1, 0], [1.5, 0.2, 0.7]),
      ...[-0.45, 0.45].flatMap((x) => [
        part(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 14), paint("#0c0c0e"), [x, 0.23, 0]),
        part(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), paint("#e95fa8"), [x, 0.24, 0]),
      ]),
      part(box, paint("#c9d0d8"), [0, 0.24, 0], [0.16, 0.08, 0.5])
    ),
  enterprise: () => {
    const fish = part(ball, paint("#d9973a"), [-0.1, 0.18, 0.12], [0.48, 0.12, 0.18]);
    fish.rotation.y = 0.3;
    return makeProp(
      part(new THREE.CylinderGeometry(0.66, 0.55, 0.08, 16), paint("#f7f3ea"), [0, 0.04, 0]),
      fish,
      ...Array.from({ length: 9 }, (_, i) => {
        const chip = part(box, paint("#f0cc62"), [0.1 + (i % 3) * 0.14, 0.12 + (i % 2) * 0.07, -0.32 + i * 0.05], [0.32, 0.07, 0.07]);
        chip.rotation.y = i * 1.3;
        return chip;
      })
    );
  },
  "lord-southampton": () =>
    makeProp(
      part(box, paint("#6b2f1a"), [0, 0.04, 0], [1.2, 0.06, 0.8]),
      ...[-0.28, 0.28].map((x) => part(box, paint("#f7f3ea"), [x, 0.1, 0], [0.52, 0.08, 0.7])),
      part(box, paint("#c9a23a"), [0.75, 0.12, 0], [0.05, 0.05, 0.6])
    ),
  "bull-and-last": () => {
    const fork = makeFork();
    fork.scale.setScalar(0.6);
    fork.position.set(0.75, 0.07, 0);
    fork.rotation.y = -Math.PI / 2;
    return makeProp(fork);
  },
  // Not very much of it, for £2.50.
  "michael-nadra": () =>
    makeProp(
      part(ball, paint("#ffffff"), [0, 0.18, 0], [0.34, 0.18, 0.24]),
      part(ball, paint("#5b2c12"), [0, 0.3, 0], [0.24, 0.04, 0.15])
    ),
  guanabana: () =>
    makeProp(
      part(box, paint("#d2372f"), [0, 0.07, 0], [0.7, 0.14, 0.5]),
      part(box, paint("#2a6ad2"), [0.04, 0.21, 0.02], [0.62, 0.14, 0.46]),
      part(box, paint("#f4efe4"), [-0.03, 0.35, 0], [0.56, 0.14, 0.42])
    ),
  "york-albany": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.45, 0], [1.1, 0.7, 0.1]),
      part(box, paint("#3a9a45"), [0, 0.45, 0.06], [0.98, 0.58, 0.02]),
      part(box, paint("#26262c"), [0, 0.05, 0], [0.4, 0.1, 0.3])
    ),
  devonshire: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.5, 0.42, 0.06, 14), paint("#f7f3ea"), [0, 0.03, 0]),
      part(ball, paint("#c98a3f"), [-0.1, 0.2, 0], [0.3, 0.2, 0.26]),
      part(box, paint("#f6e28a"), [0.3, 0.1, 0.1], [0.18, 0.1, 0.14])
    ),
  "blacklock-soho": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.6, 0.5, 0.06, 16), paint("#f7f3ea"), [0, 0.03, 0]),
      part(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16), paint("#b9803f"), [0, 0.1, 0]),
      part(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16), paint("#fbf0cf"), [0, 0.25, 0]),
      part(ball, paint("#c0304a"), [0, 0.4, 0], [0.1, 0.08, 0.1])
    ),
  sussex: () => {
    const bone = part(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 8), paint("#efe3c4"), [0, 0.42, 0]);
    bone.rotation.z = 0.5;
    return makeProp(
      part(new THREE.CylinderGeometry(0.6, 0.5, 0.06, 16), paint("#f7f3ea"), [0, 0.03, 0]),
      part(new THREE.CylinderGeometry(0.42, 0.26, 0.3, 9), paint("#d99a3a"), [0, 0.21, 0]),
      part(new THREE.CylinderGeometry(0.32, 0.3, 0.04, 9), paint("#5b2c12"), [0, 0.36, 0]),
      bone
    );
  },
  // Not very big, for £6.50.
  "ember-yard": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 12), paint("#d9652f"), [0, 0.21, 0]),
      part(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), paint("#dfe3ea"), [0, 0.43, 0])
    ),
  lescargot: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.5, 0.42, 0.06, 14), paint("#f7f3ea"), [-0.3, 0.03, 0]),
      // The last one has got as far as the edge of the table.
      ...([[-0.5, 0.06], [-0.15, 0.06], [-0.3, 0.06], [0.75, 0]] as const).flatMap(([x, y], i) => {
        const z = i === 2 ? 0.22 : -0.08;
        return [
          part(ball, paint("#c9a87a"), [x + 0.06, y + 0.04, z], [0.17, 0.05, 0.06]),
          part(ball, paint("#8a5a30"), [x, y + 0.13, z], [0.12, 0.12, 0.08]),
        ];
      })
    ),
  temper: () =>
    makeProp(
      part(box, paint("#8a3a2a"), [0, 0.12, 0], [0.9, 0.24, 0.6]),
      part(box, paint("#ecc870"), [0, 0.25, 0], [0.78, 0.04, 0.48]),
      ...[-0.22, 0.05, 0.25].map((x, i) => part(box, paint("#b9803f"), [x, 0.275, (i - 1) * 0.12], [0.16, 0.02, 0.1]))
    ),
  "ganton-arms": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), paint("#dfe8ea"), [0, 0.02, 0]),
      part(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), paint("#dfe8ea"), [0, 0.17, 0]),
      part(ball, paint("#5a1028"), [0, 0.44, 0], [0.22, 0.2, 0.22])
    ),
  "cafe-kitty": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.3, -0.14], [1.1, 0.6, 0.24]),
      part(box, paint("#26262c"), [0, 0.2, 0.1], [1.1, 0.1, 0.34]),
      part(box, paint("#f7f3ea"), [0, 0.26, 0.12], [1, 0.03, 0.26]),
      ...[-0.4, -0.26, -0.05, 0.08, 0.22, 0.4].map((x) => part(box, paint("#0c0c0e"), [x, 0.29, 0.06], [0.05, 0.03, 0.14]))
    ),
  // It leans, whatever he does to it.
  "duke-of-wellington": () => {
    const table = makeProp(
      part(box, paint("#8a5a30"), [0, 0.5, 0], [1, 0.08, 0.7]),
      ...[-0.4, 0.4].flatMap((x) => [-0.25, 0.25].map((z) => part(box, paint("#6b3e1f"), [x, 0.25, z], [0.08, 0.5, 0.08])))
    );
    table.rotation.z = 0.12;
    return makeProp(table, part(box, paint("#f4efe4"), [0.4, 0.03, 0.25], [0.24, 0.05, 0.24]));
  },
  // Longer than it needs to be.
  "mall-tavern": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.03, 0], [0.8, 0.05, 1]),
      part(box, paint("#ffffff"), [0, 0.07, 0], [0.44, 0.02, 0.9]),
      ...[-0.3, -0.16, -0.02].map((z) => part(box, paint("#8a8d94"), [0, 0.085, z], [0.32, 0.01, 0.05])),
      part(box, paint("#d2372f"), [0, 0.085, 0.24], [0.34, 0.01, 0.1])
    ),
  "cock-and-bottle": () =>
    makeProp(
      part(box, paint("#f0dfa0"), [0, 0.03, 0], [0.7, 0.05, 0.9]),
      part(box, paint("#26262c"), [-0.08, 0.06, -0.25], [0.4, 0.01, 0.05]),
      part(box, paint("#2a4a8a"), [0.5, 0.05, 0], [0.06, 0.06, 0.7])
    ),
  "prince-bonaparte": () =>
    makeProp(
      part(box, paint("#8a8d94"), [0, 0.04, 0.15], [1, 0.06, 0.6]),
      part(box, paint("#26262c"), [0, 0.42, -0.16], [1, 0.7, 0.05]),
      part(box, paint("#dfeaf2"), [0, 0.42, -0.13], [0.9, 0.58, 0.02]),
      part(box, paint("#26262c"), [0, 0.08, 0.1], [0.84, 0.02, 0.3])
    ),
  hillgate: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.5, 0.42, 0.06, 14), paint("#f7f3ea"), [0, 0.03, 0]),
      part(ball, paint("#d98a2f"), [-0.05, 0.22, 0], [0.24, 0.18, 0.2]),
      part(ball, paint("#d98a2f"), [0.18, 0.26, 0], [0.15, 0.13, 0.14]),
      part(box, paint("#5a7a3a"), [0.36, 0.3, 0], [0.12, 0.06, 0.06])
    ),
  "lion-and-unicorn": () =>
    makeProp(
      part(box, paint("#5a5a62"), [0, 0.45, 0], [1.1, 0.9, 0.6]),
      part(box, paint("#1c1414"), [0, 0.38, 0.29], [0.8, 0.62, 0.06]),
      part(box, paint("#6b3e1f"), [0, 0.95, 0.03], [1.3, 0.1, 0.74]),
      ...[-0.2, 0, 0.2].map((x, i) => part(new THREE.ConeGeometry(0.13, 0.42 + (i % 2) * 0.12, 7), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffd23f" : "#ff8a1e" }), [x, 0.32, 0.38]))
    ),
  oxford: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 14), paint("#f7f3ea"), [0, 0.03, 0]),
      part(new THREE.CylinderGeometry(0.28, 0.24, 0.32, 14), paint("#2a4a6a"), [0, 0.21, 0]),
      ...([[-0.1, 0.05], [0.1, 0.08], [0, -0.1]] as const).map(([x, z]) => part(ball, paint("#f4dc8a"), [x, 0.4, z], [0.13, 0.1, 0.12]))
    ),
  parakeet: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.34, 0.44, 1, 14), paint("#f7f3ea"), [0, 0.5, 0]),
      part(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 14), paint("#a8d0e8"), [0, 1.01, 0]),
      part(box, paint("#f7f3ea"), [0.56, 0.75, 0], [0.32, 0.1, 0.12]),
      part(box, paint("#f7f3ea"), [0.56, 0.3, 0], [0.32, 0.1, 0.12]),
      part(box, paint("#f7f3ea"), [0.68, 0.52, 0], [0.1, 0.54, 0.12])
    ),
  "junction-tavern": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.56, 0.46, 0.06, 16), paint("#f7f3ea"), [0, 0.03, 0]),
      part(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), paint("#d99a3a"), [0, 0.16, 0]),
      part(new THREE.CylinderGeometry(0.28, 0.32, 0.05, 14), paint("#b9702a"), [0, 0.28, 0]),
      part(ball, paint("#f2dc3a"), [0.42, 0.12, 0.12], [0.12, 0.08, 0.1]),
      part(ball, paint("#5fae3a"), [0.02, 0.34, 0], [0.08, 0.05, 0.07])
    ),
  castle: () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.62, 0.52, 0.06, 16), paint("#f7f3ea"), [0, 0.03, 0]),
      part(new THREE.CylinderGeometry(0.2, 0.2, 1, 12).rotateZ(Math.PI / 2), paint("#c98a3a"), [0, 0.24, 0]),
      part(new THREE.CylinderGeometry(0.15, 0.15, 1.04, 12).rotateZ(Math.PI / 2), paint("#9a5040"), [0, 0.24, 0]),
      ...[-0.25, 0, 0.25].map((x) => part(box, paint("#8a5a24"), [x, 0.43, 0], [0.05, 0.04, 0.22]))
    ),
  "white-horse": () => {
    const card = makeProp(part(box, paint("#f7f3ea"), [0, 0.4, 0], [0.7, 0.8, 0.04]), part(box, paint("#c8302a"), [0, 0.5, 0.03], [0.44, 0.1, 0.02]), part(box, paint("#8a8d94"), [0, 0.28, 0.03], [0.34, 0.05, 0.02]));
    card.rotation.x = -0.25;
    return makeProp(card, part(box, paint("#e8e0d0"), [0.05, 0.4, -0.3], [0.7, 0.8, 0.04]));
  },
  // Worth more than the table, for a few weeks in 2020.
  rotunda: () =>
    makeProp(
      ...([[-0.36, 0.16, 0], [0, 0.16, 0], [0.36, 0.16, 0], [-0.18, 0.48, 0], [0.18, 0.48, 0], [0, 0.8, 0]] as Vec[]).flatMap(([x, y, z]) => [
        part(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 14), paint("#ffffff"), [x, y, z]),
        part(new THREE.CylinderGeometry(0.06, 0.06, 0.31, 8), paint("#b08a5c"), [x, y, z]),
      ])
    ),
  harrison: () =>
    makeProp(
      part(box, paint("#dfe3ea"), [0, 0.35, 0], [1.2, 0.7, 0.6]),
      part(box, paint("#26262c"), [-0.16, 0.35, 0.31], [0.76, 0.5, 0.03]),
      part(box, new THREE.MeshBasicMaterial({ color: "#ffd98a" }), [-0.16, 0.35, 0.33], [0.6, 0.36, 0.02]),
      part(box, paint("#3aa05a"), [0.42, 0.55, 0.31], [0.22, 0.1, 0.03]),
      ...[0.4, 0.28, 0.16].map((y) => part(box, paint("#8a8d94"), [0.42, y, 0.31], [0.22, 0.06, 0.03]))
    ),
  "drake-and-morgan": () =>
    makeProp(
      ...["#a8433f", "#f4efe4", "#a8433f", "#f4efe4"].map((colour, i) => part(box, paint(colour), [0, 0.07 + i * 0.12, 0], [1.1 - i * 0.03, 0.12, 0.7 - i * 0.02]))
    ),
  // On their own, to think about what they've done.
  "bar-and-block": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.34, 0.28, 0.4, 14), paint("#5a5a62"), [0, 0.2, 0]),
      ...Array.from({ length: 9 }, (_, i) => {
        const at = (i / 8) * Math.PI * 2;
        const out = i === 8 ? 0 : 0.2;
        return part(ball, paint(i % 2 ? "#6fb04a" : "#5a9a3a"), [Math.cos(at) * out, i === 8 ? 0.5 : 0.42, Math.sin(at) * out], [0.1, 0.1, 0.1]);
      })
    ),
  // It knows what it's done.
  "old-queens-head": () =>
    makeProp(part(new THREE.CylinderGeometry(0.6, 0.5, 0.06, 16), paint("#f7f3ea"), [0, 0.03, 0]), part(ball, paint("#5fae3a"), [0, 0.16, 0], [0.11, 0.11, 0.11])),
  // The only thing in the building that can help him.
  "islington-town-house": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.85, 0.85, 0.02, 24), new THREE.MeshBasicMaterial({ color: "#ffd860", transparent: true, opacity: 0.45, depthWrite: false }), [0, 0.02, 0]),
      part(new THREE.CylinderGeometry(0.2, 0.24, 0.6, 12), new THREE.MeshLambertMaterial({ color: "#d8201a", emissive: "#7a0f0a" }), [0, 0.32, 0]),
      part(new THREE.CylinderGeometry(0.08, 0.18, 0.24, 12), new THREE.MeshLambertMaterial({ color: "#d8201a", emissive: "#7a0f0a" }), [0, 0.74, 0]),
      part(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12), paint("#f7f3ea"), [0, 0.92, 0]),
      part(new THREE.TorusGeometry(0.3, 0.035, 6, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffe28a" }), [0, 1.2, 0])
    ),
  // CDs, mostly.
  baring: () =>
    makeProp(
      part(box, paint("#b98a55"), [0, 0.35, 0], [1.1, 0.7, 0.8]),
      part(box, paint("#e8d8b0"), [0, 0.35, 0.41], [0.18, 0.7, 0.01]),
      ...[-0.36, -0.18, 0, 0.18, 0.36].map((x, i) => part(box, paint(["#d2372f", "#2a5ad0", "#e8c23a", "#3a9a45", "#e95fa8"][i]), [x, 0.76, 0], [0.09, 0.3, 0.42]))
    ),
  "tamil-crown": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.4, 0], [0.8, 0.8, 0.6]),
      part(box, paint("#f4efe4"), [0, 0.45, 0.31], [0.5, 0.3, 0.01]),
      part(box, paint("#f7f3ea"), [0, 0.92, 0], [0.34, 0.3, 0.02])
    ),
  "london-business-school": () =>
    makeProp(part(box, paint("#24344f"), [0, 0.45, 0], [0.8, 0.9, 0.05]), ...[0.7, 0.52, 0.34, 0.16].map((y) => part(box, paint("#f7f3ea"), [0, y, 0.03], [0.56, 0.06, 0.02]))),
  "lbs-gym": () =>
    makeProp(
      part(box, paint("#26262c"), [0, 0.08, 0.1], [0.8, 0.14, 1.3]),
      part(box, paint("#5a626c"), [0, 0.16, 0.1], [0.6, 0.03, 1.2]),
      ...[-0.36, 0.36].map((x) => part(box, paint("#c8d0d8"), [x, 0.6, -0.45], [0.07, 1, 0.07])),
      part(box, paint("#26262c"), [0, 1.1, -0.45], [0.84, 0.3, 0.08]),
      part(box, paint("#5fd08a"), [0, 1.12, -0.4], [0.4, 0.16, 0.02])
    ),
  "lbs-shop": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.28, 0.24, 0.6, 14), paint("#8a3a1c"), [0, 0.3, 0]),
      part(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), paint("#f0b13e"), [0, 0.64, 0]),
      part(new THREE.CylinderGeometry(0.29, 0.27, 0.24, 14), paint("#f7f3ea"), [0, 0.34, 0])
    ),
  // In a puddle that comes back every time.
  "bar-and-block-2025": () =>
    makeProp(
      part(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 16), paint("#a8d0e8"), [0, 0.02, 0], [1.3, 1, 0.7]),
      part(box, paint("#dfe3ea"), [0.2, 0.07, 0], [0.7, 0.05, 0.13]),
      part(box, paint("#26262c"), [-0.32, 0.08, 0], [0.4, 0.08, 0.12]),
      ...([[0.3, 0.1], [0.05, -0.1], [0.5, -0.02]] as const).map(([x, z]) => part(ball, paint("#d8f0ff"), [x, 0.11, z], [0.05, 0.04, 0.05]))
    ),
  // The rota, and a week of what it says nobody has done.
  "york-albany-squat": () =>
    makeProp(
      part(box, paint("#f4efe4"), [-0.45, 0.35, 0], [0.6, 0.7, 0.04]),
      ...[0, 1, 2, 3, 4].map((i) => part(ball, paint(i % 2 ? "#ffffff" : "#c9d8e0"), [0.4 + (i % 2) * 0.06, 0.08 + i * 0.12, 0], [0.34, 0.07, 0.34]))
    ),
};

/** A sign over the counter, and what's on the shelf behind it, so that nobody mistakes the gym for the canteen. */
const makeSchoolWall = (id: string) => {
  const back = -ROOM.d / 2 + 0.2;
  const along = (count: number, gap: number, y: number, size: Vec) => Array.from({ length: count }, (_, i) => ({ at: [(i - (count - 1) / 2) * gap, y, back] as Vec, size }));
  const root = new THREE.Group();
  const sign = makeSign({ "lbs-gym": "The Gym", "lbs-shop": "The Shop" }[id] ?? "The Canteen", 4);
  sign.position.set(0, 3, back + 0.15);
  root.add(sign);
  if (id === "lbs-gym") {
    const disc = new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16).rotateX(Math.PI / 2);
    root.add(copies(disc, "#26262c", along(9, 1.2, 2, [1, 1, 1])), copies(disc, "#c8402f", along(9, 1.2, 2, [0.4, 0.4, 1.2])));
  } else if (id === "lbs-shop") {
    for (const [i, colour] of ["#e95fa8", "#f0d03e", "#5fae3a"].entries()) {
      root.add(copies(box, colour, along(24, 0.45, 1.75 + i * 0.36, [0.34, 0.26, 0.2]).filter((_, n) => n % 3 === i)), copies(box, "#f7f3ea", along(24, 0.45, 1.75 + i * 0.36, [0.34, 0.26, 0.2]).filter((_, n) => n % 3 !== i)));
    }
  } else {
    for (let i = 0; i < 4; i += 1) root.add(copies(box, i % 2 ? "#8a5a3a" : "#c98a52", along(6, 1.7, 1.65 + i * 0.16, [1.2, 0.09, 0.3])));
  }
  return root;
};

const makePubDressing = (id: string, look: Look) => {
  const inSchool = SCHOOL_ROOMS.indexOf(id);
  const isSchool = inSchool >= 0;
  const width = isSchool ? NEXT_DOOR : ROOM.w + 0.6;
  const root = new THREE.Group();
  const wall = paint(look.wall);
  const panel = paint(look.panel);
  root.add(
    part(box, paint(look.floor), [0, -0.05, 0], [isSchool ? NEXT_DOOR : ROOM.w, 0.1, ROOM.d]),
    part(box, wall, [0, 1.6, -ROOM.d / 2 - 0.15], [width, 3.2, 0.3]),
    part(box, panel, [0, 0.7, -ROOM.d / 2 + 0.02], [ROOM.w, 1.4, 0.06]),
    ...(inSchool > 0
      ? [
          ...BESIDE_DOORWAY.map(({ z, d }) => part(box, panel, [-ROOM.w / 2 - 0.15, 0.6, z], [0.3, 1.2, d])),
          ...[-1, 1].map((side) => part(box, paint("#f0b13e"), [-ROOM.w / 2 - 0.15, 1, DOORWAY.z + side * (DOORWAY.w / 2 + 0.1)], [0.4, 2, 0.2])),
        ]
      : [part(box, panel, [-ROOM.w / 2 - 0.15, 0.6, 0], [0.3, 1.2, ROOM.d])]),
    // The next room along has this wall.
    ...(isSchool && inSchool < SCHOOL_ROOMS.length - 1 ? [] : [part(box, panel, [ROOM.w / 2 + 0.15, 0.6, 0], [0.3, 1.2, ROOM.d])]),
    // Taller here, so there is something to hang the picture on.
    part(box, wall, [-ROOM.w / 2 - 0.15, 1.4, WALL_SPOT.z], [0.3, 2.8, 2.4]),
    part(box, paint("#f0b13e"), [-ROOM.w / 2 + 0.03, 1.7, WALL_SPOT.z], [0.08, 1.5, 1.3]),
    part(box, paint(look.picture), [-ROOM.w / 2 + 0.08, 1.7, WALL_SPOT.z], [0.08, 1.3, 1.1])
  );
  const people = PEOPLE_SPOTS.map(({ x, z }, i) => {
    const person = makePerson(PUB_PEOPLE[id][i]);
    person.root.position.set(x, 0, z);
    root.add(person.root);
    return person;
  });
  if (id === "bull-and-last" || id === "old-queens-head") root.add(makeStag());
  if (look.tallPanels) {
    const posts = Array.from({ length: 9 }, (_, i) => ({
      at: [(i / 8 - 0.5) * (ROOM.w - 0.4), 1.2, -ROOM.d / 2 + 0.06] as Vec,
      size: [0.12, 2.4, 0.06] as Vec,
    }));
    root.add(part(box, panel, [0, 1.2, -ROOM.d / 2 + 0.01], [ROOM.w, 2.4, 0.06]), copies(box, "#8a5530", posts));
  }
  if (look.stripes) {
    const strips = Array.from({ length: 16 }, (_, i) => ({
      at: [i - ROOM.w / 2 + 0.5, 2.3, -ROOM.d / 2 + 0.01] as Vec,
      size: [0.4, 1.7, 0.04] as Vec,
    }));
    root.add(copies(box, look.stripes, strips));
  }
  if (look.bunting) {
    const flag = new THREE.ConeGeometry(0.22, 0.4, 3).rotateX(Math.PI);
    for (const [i, colour] of ["#c8202f", "#f7f3ea", "#22408a"].entries()) {
      const flags = Array.from({ length: 11 }, (_, n) => n * 3 + i).filter((n) => n < 31);
      root.add(copies(flag, colour, flags.map((n) => ({ at: [(n / 30 - 0.5) * (ROOM.w - 0.6), 2.95 - Math.sin(((n % 10) / 10) * Math.PI) * 0.25, -ROOM.d / 2 + 0.2] as Vec, size: [1, 1, 0.2] as Vec }))));
    }
  }
  if (look.neon) {
    const glow = new THREE.MeshBasicMaterial({ color: look.neon });
    root.add(...[1.75, 2.85].map((y) => part(box, glow, [0, y, -ROOM.d / 2 + 0.08], [ROOM.w - 1, 0.07, 0.05])));
  }
  if (id === "spread-eagle") root.add(makeBeards());
  if (isSchool) root.add(makeSchoolWall(id));
  const extra = EXTRA_PROPS[id]?.() ?? new THREE.Group();
  extra.position.set(EXTRA_TABLE.x, 0.81, EXTRA_TABLE.z);
  root.add(extra);
  // Standing in the back of the bar, which hides everything below the elbows.
  const { root: staff } = makePerson(BAR_STAFF[id]);
  staff.position.set(2, 0, BAR.z - 0.35);
  root.add(staff);
  const roast = makeRoast(look);
  root.add(roast);
  return { root, people, roast, extra };
};

/** Coloured lights on the floor, for when somebody gets the decks going. */
const makeDisco = () => {
  const root = new THREE.Group();
  const spots = ["#e95fa8", "#3aa0e0", "#f0d03e", "#6ae08a"].map((color, i) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, depthWrite: false });
    const spot = part(new THREE.CircleGeometry(1.3, 20).rotateX(-Math.PI / 2), material, [0, 0.04 + i * 0.01, 0]);
    root.add(spot);
    return spot;
  });
  /** They drift and never flash, so that they can't set anything off. */
  const drift = (time: number) => {
    spots.forEach((spot, i) => {
      const at = time * 0.5 + (i * Math.PI) / 2;
      spot.position.x = Math.cos(at) * 5;
      spot.position.z = 1.4 + Math.sin(at * 1.4) * 2.4;
    });
  };
  drift(0);
  return { root, drift };
};

/** The bar, the tables and the floorboards, which are the same everywhere. */
const makeFixtures = ({ hasMat = true, hasBottles = true } = {}) => {
  const root = new THREE.Group();
  const wood = "#6b3e1f";
  const boards = Array.from({ length: ROOM.d }, (_, i) => ({
    at: [0, 0.01, i - ROOM.d / 2 + 0.5] as Vec,
    size: [ROOM.w, 0.01, 0.04] as Vec,
  }));
  const bottles = Array.from({ length: 12 }, (_, i) => ({
    at: [i * 0.7 - 3.85, 2.3, -ROOM.d / 2 + 0.15] as Vec,
    size: [0.16, 0.5, 0.16] as Vec,
  }));
  root.add(
    part(box, paint(wood), [BAR.x, 0.6, BAR.z], [BAR.w, 1.2, BAR.d]),
    part(box, paint("#f0b13e"), [BAR.x, 1.23, BAR.z], [BAR.w + 0.2, 0.08, BAR.d + 0.2]),
    ...(hasMat ? [part(box, paint("#a8433f"), [DOORMAT.x, 0.03, DOORMAT.z], [2, 0.05, 0.8])] : []),
    copies(box, "#4a2a12", boards),
    ...(hasBottles ? [copies(box, "#c9552f", bottles)] : []),
    copies(box, wood, TABLES.map(({ x, z, w, d }) => ({ at: [x, 0.75, z], size: [w, 0.12, d] }))),
    copies(box, "#4a2a12", TABLES.map(({ x, z }) => ({ at: [x, 0.36, z], size: [0.3, 0.72, 0.3] })))
  );
  return root;
};

/** All three rooms at once, so that he can see into the next one. */
const makeSchool = () => {
  const root = new THREE.Group();
  const rooms = new Map(
    SCHOOL_ROOMS.map((id, i) => {
      const dressing = makePubDressing(id, LOOKS[id]);
      const room = new THREE.Group();
      room.position.x = roomMiddle(id);
      room.add(makeFixtures({ hasMat: i === 0, hasBottles: false }), dressing.root);
      root.add(room);
      dressing.roast.visible = false;
      return [id, dressing] as const;
    })
  );
  return { root, rooms };
};

export const makePubInterior = () => {
  const root = new THREE.Group();
  const fixtures = makeFixtures();
  root.add(fixtures);

  const empties = TABLES.map(({ x, z }) =>
    [-0.3, 0.3].map((dx) => {
      const glass = part(glassShape, glassPaint, [x + dx, 1.02, z]);
      root.add(glass);
      return glass;
    })
  );
  const punters = SHIFT_PEOPLE.map((person) => makePerson(person).root);
  // Points at whatever he should go to next: the bar, or his dinner.
  const pointer = part(new THREE.ConeGeometry(0.28, 0.6, 4).rotateX(Math.PI), paint("#f0b13e"), [0, 2.4, 0]);
  const disco = makeDisco();
  root.add(...punters, pointer, disco.root);

  const pubs = new Map<string, ReturnType<typeof makePubDressing>>();
  /** Shows one pub's decor and hides the rest. Nothing is built until he first goes in, or they'd all slow down the start. */
  let school: ReturnType<typeof makeSchool> | null = null;
  const dress = (id: string) => {
    const isSchool = SCHOOL_ROOMS.includes(id);
    fixtures.visible = !isSchool;
    if (school) school.root.visible = isSchool;
    if (isSchool) {
      if (!school) {
        school = makeSchool();
        root.add(school.root);
      }
      for (const { root: other } of pubs.values()) other.visible = false;
      const here = school.rooms.get(id) ?? makePubDressing(id, LOOKS[id]);
      // There's only ever one dinner, wherever he has wandered off to.
      return { ...here, roast: school.rooms.get(SCHOOL)?.roast ?? here.roast };
    }
    const pub = pubs.get(id) ?? makePubDressing(id, LOOKS[id]);
    if (!pubs.has(id)) {
      pubs.set(id, pub);
      root.add(pub.root);
    }
    for (const { root: other } of pubs.values()) other.visible = other === pub.root;
    return pub;
  };
  return { root, empties, punters, pointer, disco, dress };
};

/** The wobbling tower of empties in Lord Gravy's arms. */
export const makeStack = () => {
  const root = new THREE.Group();
  const glasses = Array.from({ length: MAX_CARRIED }, (_, i) =>
    part(glassShape, glassPaint, [0, 1.1 + i * 0.36, 0.7])
  );
  root.add(...glasses);
  return { root, glasses };
};
