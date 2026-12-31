// Who is who, and what they look like. London as it is, and nobody is the punchline for who they are.
// No graphics in here: person-model.ts turns these descriptions into something to look at.
import type { DancerId } from "./flamenco";

type Hair = "short" | "bob" | "long" | "braids" | "afro" | "bun" | "bald" | "mohawk";

export type Person = {
  skin: string;
  hair: { style: Hair; colour: string };
  top: string;
  /** Trousers, unless there is a skirt. */
  bottom: string;
  skirt?: "short" | "long" | "ruffled";
  sleeves?: string;
  /** How wide, where 1 is average. */
  build?: number;
  /** How tall, where 1 is average. */
  height?: number;
  /** Stoops a little. */
  old?: boolean;
  beard?: boolean;
  glasses?: boolean;
  /** A "beanie" is the Union Jack one that tourists buy, whatever colour it says. A "woolly" is any other. */
  headwear?: { style: "woolly" | "headscarf" | "turban" | "cap" | "wig" | "beret" | "veil" | "sunHat" | "flagHat" | "beanie" | "slogan" | "rose"; colour: string };
  /** Worn on top of everything else. */
  over?: { style: "sash" | "boa" | "hiVis"; colour: string };
  /** What gives a tourist away. */
  kit?: ("backpack" | "camera" | "bumbag" | "suitcase" | "heart")[];
  /** In the hand that would have a drink in it. */
  holds?: "phone" | "clipboard" | "fan" | "cocktail" | "placard" | "map" | "selfieStick" | "castanets";
  aid?: "wheelchair" | "stick" | "guideDog" | "whiteCane";
  drink?: "pint" | "juice";
};

export const SKIN = {
  pale: "#f3cfb3",
  light: "#e3ad85",
  olive: "#c98d62",
  brown: "#a06a43",
  dark: "#7a4a2c",
  deep: "#54321f",
};
export const HAIR = {
  black: "#1f1613",
  brown: "#4a2a12",
  blonde: "#d9b25c",
  ginger: "#b8511f",
  grey: "#a9a6a0",
  white: "#ece8df",
};
export const DENIM = "#34496b";
export const BLACK = "#26262c";
const ARSENAL = { top: "#d2272f", sleeves: "#f4efe4" };

/** Forgets the sun cream every summer. */
export const isSunburnt = ({ skin }: Person) => skin === SKIN.pale;

/** They come out for Halloween, and are the only ones not dressed up. */
export const GOTH_LOOKS: Person[] = [
  {
    skin: SKIN.pale,
    hair: { style: "long", colour: "#5a2a7a" },
    top: BLACK,
    bottom: BLACK,
    skirt: "long",
    height: 1.02,
  },
  { skin: SKIN.deep, hair: { style: "braids", colour: HAIR.black }, top: "#1b1b20", bottom: BLACK, glasses: true, height: 1.06 },
];

/** The people inside each pub, in the order of PEOPLE_SPOTS. The last lot are squatters. */
export const PUB_PEOPLE: Record<string, Person[]> = {
  "spread-eagle": [
    {
      skin: SKIN.pale,
      hair: { style: "bun", colour: HAIR.white },
      top: "#5a8a4a",
      bottom: "#6a4a6a",
      skirt: "long",
      old: true,
      height: 0.92,
      glasses: true,
      aid: "stick",
    },
    {
      skin: SKIN.dark,
      hair: { style: "short", colour: HAIR.black },
      top: "#3f6fa8",
      bottom: BLACK,
      height: 1.06,
      beard: true,
      drink: "juice",
    },
  ],
  "lock-tavern": [
    {
      skin: SKIN.deep,
      hair: { style: "bald", colour: HAIR.black },
      ...ARSENAL,
      bottom: DENIM,
      build: 1.2,
      beard: true,
      drink: "pint",
    },
    {
      skin: SKIN.light,
      hair: { style: "short", colour: HAIR.grey },
      ...ARSENAL,
      bottom: BLACK,
      height: 0.95,
      drink: "pint",
    },
  ],
  enterprise: [
    {
      skin: SKIN.olive,
      hair: { style: "bob", colour: HAIR.brown },
      top: "#7a5a9a",
      bottom: DENIM,
      glasses: true,
      aid: "wheelchair",
      drink: "pint",
    },
    {
      skin: SKIN.dark,
      hair: { style: "afro", colour: HAIR.black },
      top: "#e0a02f",
      bottom: "#8a2f4a",
      skirt: "long",
      drink: "pint",
    },
  ],
  "lord-southampton": [
    {
      skin: SKIN.brown,
      hair: { style: "short", colour: HAIR.black },
      headwear: { style: "turban", colour: "#e07a2f" },
      beard: true,
      top: "#3f6fa8",
      bottom: "#5a4a3a",
      build: 1.1,
    },
    {
      skin: SKIN.pale,
      hair: { style: "long", colour: HAIR.ginger },
      top: "#a8433f",
      bottom: BLACK,
      aid: "guideDog",
    },
  ],
  "bull-and-last": [
    {
      skin: SKIN.dark,
      hair: { style: "bob", colour: HAIR.black },
      top: "#c9a23a",
      bottom: "#3a4a5a",
      skirt: "long",
      glasses: true,
    },
    {
      skin: SKIN.light,
      hair: { style: "bald", colour: HAIR.grey },
      top: "#4a6a4a",
      bottom: "#5a4a3a",
      beard: true,
      build: 1.15,
      drink: "pint",
    },
  ],
  "michael-nadra": [
    // Wearing shorts, in his heart.
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.grey }, top: "#3a4a6a", bottom: "#c8b890", old: true },
    {
      skin: SKIN.deep,
      hair: { style: "bun", colour: HAIR.black },
      top: "#8a2f4a",
      bottom: BLACK,
      skirt: "long",
      height: 1.04,
    },
  ],
  guanabana: [
    {
      skin: SKIN.dark,
      hair: { style: "afro", colour: HAIR.grey },
      top: "#3aa05a",
      bottom: "#3a4a6a",
      glasses: true,
      drink: "juice",
    },
    {
      skin: SKIN.brown,
      hair: { style: "short", colour: HAIR.black },
      headwear: { style: "headscarf", colour: "#d86a4a" },
      top: "#f0d060",
      bottom: "#5a3a5a",
      skirt: "long",
      drink: "juice",
    },
  ],
  // Here for the football.
  "york-albany": [
    { skin: SKIN.olive, hair: { style: "short", colour: HAIR.black }, top: "#f4f4f4", bottom: "#2f3a6a", build: 1.15, drink: "pint" },
    { skin: SKIN.pale, hair: { style: "long", colour: HAIR.blonde }, top: "#f4f4f4", bottom: "#2f3a6a", aid: "wheelchair" },
  ],
  devonshire: [
    { skin: SKIN.dark, hair: { style: "braids", colour: HAIR.black }, top: "#2f6a5a", bottom: DENIM, glasses: true, holds: "phone" },
    { skin: SKIN.light, hair: { style: "short", colour: HAIR.brown }, top: "#c9b48a", bottom: "#3a2a20", beard: true, build: 1.1, drink: "pint" },
  ],
  "blacklock-soho": [
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#8a2f4a", bottom: BLACK, holds: "cocktail" },
    { skin: SKIN.pale, hair: { style: "bald", colour: HAIR.white }, top: "#6a7a8a", bottom: "#5a4a3a", old: true, glasses: true, drink: "pint" },
  ],
  sussex: [
    { skin: SKIN.olive, hair: { style: "bun", colour: HAIR.grey }, top: "#3a6a8a", bottom: BLACK, skirt: "long", aid: "wheelchair" },
    { skin: SKIN.deep, hair: { style: "short", colour: HAIR.black }, top: "#7f9a6a", bottom: DENIM, glasses: true, drink: "juice" },
  ],
  "ember-yard": [
    { skin: SKIN.light, hair: { style: "long", colour: HAIR.black }, top: "#d9652f", bottom: BLACK, build: 1.15, drink: "juice" },
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.grey }, headwear: { style: "cap", colour: "#5a6a4a" }, top: "#5a6a4a", bottom: "#4a3a2a", old: true, aid: "stick" },
  ],
  lescargot: [
    { skin: SKIN.deep, hair: { style: "bun", colour: HAIR.grey }, top: "#6a3a7a", bottom: "#3a2a4a", skirt: "long", glasses: true },
    { skin: SKIN.pale, hair: { style: "bob", colour: HAIR.ginger }, headwear: { style: "beret", colour: "#2f3a6a" }, top: "#f4efe4", bottom: "#2f3a6a", holds: "cocktail" },
  ],
  temper: [
    { skin: SKIN.deep, hair: { style: "short", colour: HAIR.black }, top: "#b0522f", bottom: BLACK, beard: true, drink: "pint" },
    { skin: SKIN.light, hair: { style: "bob", colour: HAIR.brown }, top: "#3f6a4a", bottom: DENIM, holds: "phone" },
  ],
  "ganton-arms": [
    { skin: SKIN.pale, hair: { style: "short", colour: HAIR.ginger }, top: "#e08a2a", bottom: DENIM, build: 1.15, drink: "pint" },
    { skin: SKIN.brown, hair: { style: "long", colour: HAIR.black }, top: "#2f5a7a", bottom: "#26262c", glasses: true },
  ],
  "cafe-kitty": [
    { skin: SKIN.olive, hair: { style: "bun", colour: HAIR.brown }, top: "#c98a9a", bottom: BLACK, skirt: "long", holds: "cocktail" },
    { skin: SKIN.dark, hair: { style: "bald", colour: HAIR.black }, top: "#5a4a8a", bottom: "#3a3a46", glasses: true, drink: "juice" },
  ],
  "duke-of-wellington": [
    { skin: SKIN.light, hair: { style: "short", colour: HAIR.grey }, headwear: { style: "cap", colour: "#d0386a" }, top: "#2f6a3a", bottom: DENIM, old: true, drink: "pint" },
    { skin: SKIN.dark, hair: { style: "braids", colour: HAIR.black }, top: "#c0304a", bottom: BLACK, build: 1.1 },
  ],
  "mall-tavern": [
    { skin: SKIN.pale, hair: { style: "bob", colour: HAIR.white }, top: "#8a4a9a", bottom: "#3a3a46", skirt: "long", old: true, holds: "cocktail" },
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#e0a030", bottom: DENIM, beard: true, drink: "pint" },
  ],
  "cock-and-bottle": [
    { skin: SKIN.olive, hair: { style: "bald", colour: HAIR.brown }, top: "#f4f4f4", bottom: "#3a3a46", glasses: true, holds: "clipboard" },
    { skin: SKIN.deep, hair: { style: "afro", colour: HAIR.black }, top: "#5a9a4a", bottom: "#6a4a30" },
  ],
  "prince-bonaparte": [
    { skin: SKIN.brown, hair: { style: "long", colour: HAIR.brown }, top: "#e95fa8", bottom: BLACK, skirt: "short", holds: "cocktail" },
    { skin: SKIN.pale, hair: { style: "bun", colour: HAIR.ginger }, top: "#7a2a5a", bottom: DENIM, glasses: true, drink: "juice" },
  ],
  hillgate: [
    { skin: SKIN.dark, hair: { style: "short", colour: HAIR.grey }, top: "#2f5a7a", bottom: BLACK, holds: "phone" },
    { skin: SKIN.light, hair: { style: "long", colour: HAIR.blonde }, top: "#e08a2a", bottom: "#3a3a46", aid: "wheelchair" },
  ],
  "lion-and-unicorn": [
    { skin: SKIN.pale, hair: { style: "bun", colour: HAIR.ginger }, top: "#c98a3a", bottom: DENIM, glasses: true },
    { skin: SKIN.dark, hair: { style: "short", colour: HAIR.grey }, top: "#4a5a7a", bottom: BLACK, old: true, aid: "stick", drink: "pint" },
  ],
  oxford: [
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#e8e2d4", bottom: DENIM, beard: true, drink: "pint" },
    { skin: SKIN.pale, hair: { style: "bun", colour: HAIR.blonde }, top: "#5f9a4a", bottom: BLACK, glasses: true, drink: "juice" },
  ],
  parakeet: [
    { skin: SKIN.deep, hair: { style: "short", colour: HAIR.grey }, top: "#2f4a7a", bottom: BLACK, glasses: true, old: true },
    { skin: SKIN.olive, hair: { style: "long", colour: HAIR.brown }, top: "#e88ab0", bottom: DENIM, holds: "cocktail" },
  ],
  "junction-tavern": [
    { skin: SKIN.light, hair: { style: "bob", colour: HAIR.brown }, top: "#3a8a9a", bottom: BLACK, holds: "cocktail" },
    { skin: SKIN.deep, hair: { style: "afro", colour: HAIR.black }, top: "#e8c23a", bottom: DENIM, build: 1.12, drink: "pint" },
  ],
  castle: [
    { skin: SKIN.pale, hair: { style: "short", colour: HAIR.white }, top: "#7a6a48", bottom: "#5a4a3a", glasses: true, old: true, drink: "pint" },
    { skin: SKIN.dark, hair: { style: "bob", colour: HAIR.black }, top: "#c96a8a", bottom: DENIM, drink: "juice" },
  ],
  "white-horse": [
    { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.black }, top: "#3a6a9a", bottom: DENIM, holds: "phone" },
    { skin: SKIN.light, hair: { style: "short", colour: HAIR.ginger }, top: "#e8dcc8", bottom: BLACK, beard: true, build: 1.12, drink: "pint" },
  ],
  rotunda: [
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#5a6a7a", bottom: DENIM, glasses: true, beard: true, holds: "phone" },
    { skin: SKIN.pale, hair: { style: "bob", colour: HAIR.grey }, top: "#7a2f4a", bottom: BLACK, skirt: "long", old: true, holds: "cocktail" },
  ],
  harrison: [
    { skin: SKIN.deep, hair: { style: "long", colour: HAIR.black }, headwear: { style: "cap", colour: "#a8433f" }, top: "#3a3a46", bottom: DENIM, beard: true, holds: "phone" },
    { skin: SKIN.light, hair: { style: "bun", colour: HAIR.brown }, top: "#4a8a7a", bottom: "#4a3a2a", glasses: true, drink: "pint" },
  ],
  "old-queens-head": [
    { skin: SKIN.light, hair: { style: "short", colour: HAIR.brown }, top: "#a8433f", bottom: DENIM, beard: true, drink: "pint" },
    { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#c8b48a", bottom: BLACK, glasses: true, holds: "phone" },
  ],
  "islington-town-house": [
    { skin: SKIN.dark, hair: { style: "short", colour: HAIR.grey }, top: "#3a4358", bottom: "#3a4358", old: true, holds: "phone" },
    { skin: SKIN.olive, hair: { style: "long", colour: HAIR.black }, top: "#26262c", bottom: BLACK, skirt: "short", holds: "cocktail" },
  ],
  baring: [
    { skin: SKIN.pale, hair: { style: "bob", colour: HAIR.brown }, top: "#8a9a8a", bottom: DENIM, holds: "phone" },
    { skin: SKIN.deep, hair: { style: "bun", colour: HAIR.black }, top: "#e8c23a", bottom: BLACK, holds: "cocktail" },
  ],
  "tamil-crown": [
    { skin: SKIN.light, hair: { style: "bun", colour: HAIR.blonde }, top: "#4a8a7a", bottom: "#c8b890", glasses: true, holds: "phone" },
    { skin: SKIN.dark, hair: { style: "bald", colour: HAIR.black }, top: "#d84a9a", bottom: BLACK, beard: true, drink: "pint" },
  ],
  "london-business-school": [
    { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.black }, top: "#24344f", bottom: "#c8b890", glasses: true, holds: "phone" },
    { skin: SKIN.pale, hair: { style: "short", colour: HAIR.blonde }, top: "#8fb0d8", bottom: "#3a4358", drink: "juice" },
  ],
  "lbs-gym": [
    { skin: SKIN.deep, hair: { style: "short", colour: HAIR.black }, top: "#e0702f", bottom: BLACK, height: 1.08 },
    { skin: SKIN.light, hair: { style: "bun", colour: HAIR.ginger }, top: "#3aa08a", bottom: BLACK, holds: "phone" },
  ],
  "lbs-shop": [
    { skin: SKIN.olive, hair: { style: "bob", colour: HAIR.black }, top: "#d8d0c0", bottom: DENIM, glasses: true, holds: "phone" },
    { skin: SKIN.dark, hair: { style: "braids", colour: HAIR.black }, top: "#5a3a7a", bottom: DENIM, drink: "juice" },
  ],
  "drake-and-morgan": [
    { skin: SKIN.olive, hair: { style: "long", colour: HAIR.brown }, top: "#d8a0a0", bottom: "#3a4358", holds: "cocktail" },
    { skin: SKIN.dark, hair: { style: "bald", colour: HAIR.black }, top: "#e0b030", bottom: BLACK, build: 1.15, holds: "cocktail" },
  ],
  "bar-and-block": [
    { skin: SKIN.pale, hair: { style: "short", colour: HAIR.ginger }, top: "#8ad0e0", bottom: "#c8b890", build: 1.2, drink: "pint" },
    { skin: SKIN.brown, hair: { style: "braids", colour: HAIR.black }, top: "#e0702f", bottom: DENIM, aid: "stick" },
  ],
  "bar-and-block-2025": [
    { skin: SKIN.light, hair: { style: "bald", colour: HAIR.grey }, top: "#5a6a5a", bottom: "#4a3a2a", old: true, glasses: true, drink: "pint" },
    { skin: SKIN.deep, hair: { style: "afro", colour: HAIR.black }, top: "#8ad0e0", bottom: BLACK, build: 1.1, holds: "fan" },
  ],
  "york-albany-squat": [
    { skin: SKIN.light, hair: { style: "braids", colour: "#3aa08a" }, top: "#b0522f", bottom: "#4a5a3a", glasses: true },
    { skin: SKIN.deep, hair: { style: "afro", colour: HAIR.black }, top: "#6a4a8a", bottom: DENIM, beard: true, drink: "juice" },
  ],
};

/** Dodged by anyone collecting glasses. They stagger, so nobody here has a stick, dog or wheelchair. */
export const SHIFT_PEOPLE: Person[] = [
  { skin: SKIN.light, hair: { style: "short", colour: HAIR.brown }, top: "#3f6fa8", bottom: DENIM, drink: "pint" },
  {
    skin: SKIN.deep,
    hair: { style: "braids", colour: HAIR.black },
    top: "#c9433f",
    bottom: DENIM,
    drink: "pint",
  },
  {
    skin: SKIN.pale,
    hair: { style: "bald", colour: HAIR.grey },
    top: "#5a8a4a",
    bottom: "#5a4a3a",
    build: 1.25,
    beard: true,
    drink: "pint",
  },
  {
    skin: SKIN.olive,
    hair: { style: "long", colour: HAIR.black },
    top: "#7a5a9a",
    bottom: BLACK,
    skirt: "short",
    drink: "pint",
  },
  {
    skin: SKIN.brown,
    hair: { style: "short", colour: HAIR.black },
    top: "#d08a2f",
    bottom: BLACK,
    glasses: true,
    height: 1.08,
    drink: "pint",
  },
  {
    skin: SKIN.pale,
    hair: { style: "bob", colour: HAIR.blonde },
    top: "#2f8a8a",
    bottom: DENIM,
    build: 1.15,
    drink: "pint",
  },
  {
    skin: SKIN.light,
    hair: { style: "short", colour: HAIR.white },
    headwear: { style: "cap", colour: "#6b5b4a" },
    top: "#c05a8a",
    bottom: "#5a4a3a",
    old: true,
    height: 0.94,
    drink: "pint",
  },
  { skin: SKIN.dark, hair: { style: "short", colour: HAIR.black }, top: "#e8e2d4", bottom: DENIM, drink: "pint" },
  {
    skin: SKIN.pale,
    hair: { style: "bun", colour: HAIR.ginger },
    top: "#c6d02a",
    bottom: "#3a5a4a",
    height: 0.9,
    drink: "pint",
  },
];

/** The people after gravy granules, in the order of CUSTOMERS. */
export const CUSTOMER_PEOPLE: Person[] = [
  {
    skin: SKIN.pale,
    hair: { style: "short", colour: HAIR.ginger },
    top: "#3f6fa8",
    bottom: BLACK,
    beard: true,
    height: 1.08,
  },
  {
    skin: SKIN.olive,
    hair: { style: "short", colour: HAIR.black },
    headwear: { style: "headscarf", colour: "#2f8a8a" },
    top: "#c05a6a",
    bottom: "#4a3a5a",
    skirt: "long",
  },
  {
    skin: SKIN.light,
    hair: { style: "short", colour: HAIR.blonde },
    top: "#e0702f",
    bottom: DENIM,
    build: 1.15,
    aid: "wheelchair",
  },
  {
    skin: SKIN.deep,
    hair: { style: "bun", colour: HAIR.grey },
    top: "#7a3a8a",
    bottom: "#3a3a5a",
    skirt: "long",
    old: true,
    build: 1.15,
    glasses: true,
  },
  {
    skin: SKIN.light,
    hair: { style: "long", colour: HAIR.brown },
    top: "#e8c22f",
    bottom: "#2f5a4a",
    skirt: "short",
  },
  {
    skin: SKIN.brown,
    hair: { style: "short", colour: HAIR.grey },
    top: "#5a8a4a",
    bottom: "#5a4a3a",
    old: true,
    glasses: true,
    aid: "stick",
  },
];

export const DAVE_LOOK: Person = {
  skin: SKIN.light,
  hair: { style: "short", colour: HAIR.brown },
  top: "#6b5b3a",
  bottom: BLACK,
};

export const OFFICER_LOOK: Person = {
  skin: SKIN.dark,
  hair: { style: "bob", colour: HAIR.black },
  top: "#d5f02e",
  bottom: "#22262e",
  glasses: true,
};

/** Whoever is behind the bar in each pub. Made up, and only a face: real pubs' staff are off limits. */
export const BAR_STAFF: Record<string, Person> = {
  "spread-eagle": { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.black }, top: "#2f5a6b", bottom: BLACK },
  "lock-tavern": {
    skin: SKIN.pale,
    hair: { style: "bob", colour: "#d0589a" },
    top: "#e8e2d4",
    bottom: BLACK,
    glasses: true,
  },
  enterprise: { skin: SKIN.deep, hair: { style: "short", colour: HAIR.black }, top: "#e8e2d4", bottom: DENIM, beard: true },
  "lord-southampton": {
    skin: SKIN.olive,
    hair: { style: "short", colour: HAIR.black },
    headwear: { style: "headscarf", colour: "#8a3a5a" },
    top: "#e8e2d4",
    bottom: BLACK,
  },
  "bull-and-last": { skin: SKIN.dark, hair: { style: "braids", colour: HAIR.black }, top: "#e8e2d4", bottom: "#2c3d4f" },
  "michael-nadra": { skin: SKIN.light, hair: { style: "bun", colour: HAIR.brown }, top: "#26262c", bottom: "#26262c" },
  guanabana: { skin: SKIN.deep, hair: { style: "long", colour: HAIR.black }, top: "#2a8a7a", bottom: DENIM },
  "york-albany": { skin: SKIN.olive, hair: { style: "bald", colour: HAIR.black }, top: "#e8e2d4", bottom: BLACK, beard: true },
  devonshire: { skin: SKIN.pale, hair: { style: "bun", colour: HAIR.brown }, top: "#1c2a24", bottom: BLACK },
  "blacklock-soho": { skin: SKIN.dark, hair: { style: "short", colour: HAIR.black }, top: "#26262c", bottom: DENIM, beard: true },
  sussex: { skin: SKIN.light, hair: { style: "short", colour: HAIR.ginger }, top: "#e8e2d4", bottom: BLACK, beard: true },
  "ember-yard": { skin: SKIN.olive, hair: { style: "braids", colour: HAIR.brown }, top: "#26262c", bottom: BLACK },
  lescargot: { skin: SKIN.brown, hair: { style: "bob", colour: HAIR.black }, top: "#f4f4f4", bottom: BLACK, glasses: true },
  temper: { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.black }, top: "#26262c", bottom: BLACK },
  "ganton-arms": { skin: SKIN.light, hair: { style: "long", colour: HAIR.blonde }, top: "#24405a", bottom: BLACK },
  "cafe-kitty": { skin: SKIN.pale, hair: { style: "short", colour: HAIR.grey }, top: "#f4f4f4", bottom: BLACK, beard: true },
  "duke-of-wellington": { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.brown }, top: "#22344f", bottom: BLACK },
  "mall-tavern": { skin: SKIN.pale, hair: { style: "short", colour: HAIR.brown }, top: "#26262c", bottom: DENIM, glasses: true },
  "cock-and-bottle": { skin: SKIN.light, hair: { style: "bob", colour: HAIR.grey }, top: "#7a2a24", bottom: BLACK },
  "prince-bonaparte": { skin: SKIN.deep, hair: { style: "bald", colour: HAIR.black }, top: "#e8e2d4", bottom: BLACK, beard: true },
  hillgate: { skin: SKIN.olive, hair: { style: "long", colour: HAIR.black }, top: "#2f5a6a", bottom: BLACK },
  "lion-and-unicorn": { skin: SKIN.light, hair: { style: "short", colour: HAIR.brown }, top: "#7a2430", bottom: BLACK, beard: true, build: 1.1 },
  oxford: { skin: SKIN.light, hair: { style: "bob", colour: HAIR.ginger }, top: "#26262c", bottom: DENIM },
  parakeet: { skin: SKIN.dark, hair: { style: "short", colour: HAIR.black }, top: "#2f6a4a", bottom: BLACK, beard: true },
  "junction-tavern": { skin: SKIN.olive, hair: { style: "bun", colour: HAIR.black }, top: "#2f4a5a", bottom: DENIM },
  castle: { skin: SKIN.brown, hair: { style: "long", colour: HAIR.black }, top: "#5a2a24", bottom: BLACK },
  "white-horse": { skin: SKIN.pale, hair: { style: "bun", colour: HAIR.blonde }, top: "#2f4238", bottom: BLACK },
  rotunda: { skin: SKIN.dark, hair: { style: "bob", colour: HAIR.black }, top: "#e8e2d4", bottom: BLACK },
  harrison: { skin: SKIN.pale, hair: { style: "short", colour: HAIR.black }, top: "#1f3a30", bottom: DENIM, beard: true },
  "drake-and-morgan": { skin: SKIN.brown, hair: { style: "bun", colour: HAIR.black }, top: "#26262c", bottom: BLACK, glasses: true },
  "bar-and-block": { skin: SKIN.deep, hair: { style: "short", colour: HAIR.black }, top: "#7a2420", bottom: BLACK },
  "old-queens-head": { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#3a2a3a", bottom: DENIM, beard: true },
  "islington-town-house": { skin: SKIN.pale, hair: { style: "short", colour: HAIR.brown }, top: "#f4f4f4", bottom: BLACK },
  baring: { skin: SKIN.olive, hair: { style: "bun", colour: HAIR.black }, top: "#2f4a44", bottom: BLACK },
  "tamil-crown": { skin: SKIN.deep, hair: { style: "long", colour: HAIR.black }, top: "#7a2f1a", bottom: BLACK },
  "london-business-school": { skin: SKIN.light, hair: { style: "short", colour: HAIR.grey }, top: "#f4f4f4", bottom: "#3a4358" },
  "lbs-gym": { skin: SKIN.brown, hair: { style: "short", colour: HAIR.black }, top: "#24344f", bottom: BLACK },
  "lbs-shop": { skin: SKIN.dark, hair: { style: "bob", colour: HAIR.brown }, top: "#7a2a4a", bottom: BLACK, glasses: true },
  "bar-and-block-2025": { skin: SKIN.olive, hair: { style: "short", colour: HAIR.brown }, top: "#7a2420", bottom: BLACK, glasses: true },
  "york-albany-squat": { skin: SKIN.brown, hair: { style: "long", colour: "#d0589a" }, top: "#3a3f2a", bottom: BLACK },
};

/** In the order of PUNKS. */
export const PUNK_LOOKS: Person[] = [
  {
    skin: SKIN.brown,
    hair: { style: "mohawk", colour: "#e0308a" },
    top: BLACK,
    bottom: "#b3262e",
    skirt: "short",
  },
  {
    skin: SKIN.pale,
    hair: { style: "mohawk", colour: "#4fc23a" },
    top: BLACK,
    bottom: "#b3262e",
    height: 1.03,
    build: 0.9,
  },
];

export const passerBy = (
  skin: string,
  [style, colour]: [Hair, string],
  top: string,
  bottom: string,
  extras: Partial<Person> = {}
): Person => ({ skin, hair: { style, colour }, top, bottom, ...extras });

/** On the escalator, in bright colours, looking the wrong way. */
export const TOURIST_LOOKS: Person[] = [
  passerBy(SKIN.pale, ["short", HAIR.blonde], "#f0703a", "#d8cba0", { headwear: { style: "cap", colour: "#3aa0e0" }, holds: "phone", kit: ["backpack", "camera"] }),
  passerBy(SKIN.brown, ["long", HAIR.black], "#f7f7f7", DENIM, { holds: "selfieStick", kit: ["heart", "suitcase"] }),
  passerBy(SKIN.light, ["bob", HAIR.brown], "#5ac0a0", "#f4efe4", { glasses: true, headwear: { style: "sunHat", colour: "#f2dfa8" }, kit: ["camera"], holds: "map" }),
  passerBy(SKIN.deep, ["short", HAIR.black], "#f0d03e", "#3a5a8a", { build: 1.15, holds: "selfieStick", kit: ["backpack", "bumbag"] }),
  passerBy(SKIN.olive, ["bald", HAIR.brown], "#8ad04a", "#d8cba0", { beard: true, build: 1.2, headwear: { style: "flagHat", colour: "#24408a" }, kit: ["camera", "bumbag"] }),
  passerBy(SKIN.pale, ["bun", HAIR.ginger], "#4a9ae0", "#e8b0a0", { skirt: "short", kit: ["backpack"], holds: "map" }),
  passerBy(SKIN.dark, ["braids", HAIR.black], "#f7f7f7", "#5a4a8a", { height: 1.05, headwear: { style: "beanie", colour: "#24408a" }, kit: ["heart", "backpack"] }),
  passerBy(SKIN.light, ["short", HAIR.white], "#d2372f", "#d8cba0", { old: true, headwear: { style: "cap", colour: "#f4f4f4" }, kit: ["camera", "bumbag"], holds: "map" }),
  passerBy(SKIN.olive, ["long", HAIR.brown], "#b07ae0", DENIM, { headwear: { style: "beret", colour: "#d2372f" }, kit: ["suitcase"], holds: "phone" }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#3ad0d0", "#4a5a3a", { headwear: { style: "turban", colour: "#f0a030" }, beard: true, kit: ["camera", "backpack"] }),
  passerBy(SKIN.pale, ["afro", HAIR.brown], "#f7b0c8", "#3a5a8a", { glasses: true, build: 0.9, headwear: { style: "sunHat", colour: "#ffd0e0" }, kit: ["suitcase"] }),
  passerBy(SKIN.deep, ["bob", HAIR.black], "#f7f7f7", "#e8e2d4", { skirt: "long", kit: ["heart", "camera"], holds: "map" }),
  passerBy(SKIN.light, ["short", HAIR.ginger], "#f4e06a", DENIM, { height: 1.08, holds: "phone", headwear: { style: "flagHat", colour: "#24408a" }, kit: ["backpack"] }),
  passerBy(SKIN.brown, ["bun", HAIR.grey], "#e0508a", "#5a4a5a", { headwear: { style: "headscarf", colour: "#5ad0e8" }, skirt: "long", old: true, kit: ["bumbag", "suitcase"] }),
];
/** Outside Oxford Circus, and wearing the stock. */
export const HAT_SELLER_LOOK: Person = passerBy(SKIN.olive, ["short", HAIR.grey], "#3a5a3a", "#34343c", {
  headwear: { style: "beanie", colour: "#24408a" },
  over: { style: "hiVis", colour: "#f0a030" },
  beard: true,
  build: 1.15,
});
/** Outside Oxford Circus too. She knows exactly where everything is, unlike him. */
export const CANE_LOOK: Person = passerBy(SKIN.brown, ["bob", HAIR.black], "#e0a02a", "#2f3a5a", { skirt: "long", glasses: true, aid: "whiteCane" });
/** The man in Soho who mends his roof with Yorkshire puddings. */
export const ROOFER_LOOK: Person = { skin: "#a86f48", hair: { style: "short", colour: "#9a9a9a" }, top: "#e8b23a", bottom: "#3d5a80", beard: true, build: 1.1 };
export const DANCER_LOOKS: Record<DancerId | "ines", Person> = {
  "flamenco-soho": passerBy(SKIN.pale, ["bun", HAIR.blonde], "#d0202a", "#d0202a", { skirt: "ruffled", headwear: { style: "rose", colour: "#f7e39a" }, holds: "castanets" }),
  "flamenco-notting-hill": passerBy(SKIN.olive, ["short", HAIR.black], "#26262c", BLACK, { sleeves: "#f4efe4", over: { style: "sash", colour: "#d0202a" }, holds: "castanets", height: 1.04 }),
  ines: passerBy(SKIN.olive, ["bun", HAIR.black], "#c8202a", "#e8b83a", { skirt: "ruffled", headwear: { style: "rose", colour: "#d0202a" }, holds: "castanets" }),
};
/** Sir Justin Jugg, who thinks gravy goes on the side. */
export const RIVAL_LOOK: Person = passerBy(SKIN.pale, ["short", HAIR.white], "#6a2f4a", "#3a3a44", { glasses: true, build: 0.9, height: 1.05, over: { style: "sash", colour: "#f4efe4" } });
/** Who turns up to listen at Speakers' Corner. */
export const LISTENER_LOOKS: Person[] = [
  passerBy(SKIN.brown, ["short", HAIR.black], "#e8a030", DENIM, { glasses: true }),
  passerBy(SKIN.pale, ["bun", HAIR.white], "#7a5ab0", "#5a5a6a", { old: true, aid: "stick", skirt: "long" }),
  passerBy(SKIN.deep, ["braids", HAIR.black], "#3aa07a", "#26262c", { skirt: "short" }),
  passerBy(SKIN.light, ["bald", HAIR.brown], "#d8604a", "#c9b48a", { beard: true, build: 1.2 }),
  passerBy(SKIN.olive, ["long", HAIR.brown], "#f4efe4", DENIM, { holds: "phone" }),
  passerBy(SKIN.dark, ["afro", HAIR.black], "#3a6ad0", "#c9b48a", { height: 1.05 }),
  passerBy(SKIN.pale, ["short", HAIR.ginger], "#4a8a4a", BLACK, { aid: "wheelchair" }),
  passerBy(SKIN.brown, ["long", HAIR.black], "#c84a80", "#5a3a6a", { headwear: { style: "headscarf", colour: "#e8c85a" }, skirt: "long" }),
  passerBy(SKIN.olive, ["short", HAIR.grey], "#26262c", "#26262c", { glasses: true, height: 0.96 }),
  passerBy(SKIN.light, ["bob", HAIR.blonde], "#5ac0d8", "#f4efe4", { headwear: { style: "beret", colour: "#d0202a" } }),
];
/** He isn't moving. The hat says why. */
export const STUBBORN_LOOK: Person = passerBy(SKIN.pale, ["short", HAIR.blonde], "#f4f4f4", "#d8cba0", {
  headwear: { style: "slogan", colour: "#d0202a" },
  build: 1.35,
  kit: ["camera", "bumbag"],
});
/** In dark coats, looking at the train they've just missed. */
export const COMMUTER_LOOKS: Person[] = [
  passerBy(SKIN.pale, ["short", HAIR.brown], "#22242c", BLACK, { height: 1.12, build: 0.9 }),
  passerBy(SKIN.deep, ["bun", HAIR.black], "#2a2a38", BLACK, { height: 1.08, glasses: true }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#30303a", BLACK, { height: 1.1, beard: true }),
  passerBy(SKIN.light, ["bob", HAIR.blonde], "#26262c", BLACK, { height: 1.1, skirt: "short" }),
  passerBy(SKIN.olive, ["bald", HAIR.black], "#1f2430", BLACK, { height: 1.14, glasses: true }),
  passerBy(SKIN.dark, ["short", HAIR.black], "#2c2c34", BLACK, { height: 1.12 }),
  passerBy(SKIN.pale, ["long", HAIR.ginger], "#24262e", BLACK, { height: 1.06 }),
  passerBy(SKIN.brown, ["bob", HAIR.black], "#2e3038", BLACK, { height: 1.08, glasses: true }),
];

/** Everybody going up and down the High Street. */
export const PASSERS_BY: Person[] = [
  passerBy(SKIN.brown, ["long", HAIR.black], "#e0702f", DENIM),
  passerBy(SKIN.pale, ["short", HAIR.brown], "#3a5a8a", BLACK, { height: 1.1, build: 0.9 }),
  passerBy(SKIN.deep, ["afro", HAIR.black], "#2f9a7a", "#5a4a3a", { glasses: true }),
  passerBy(SKIN.light, ["bob", HAIR.grey], "#b03a5a", "#4a4a5a", { skirt: "long", old: true, height: 0.92 }),
  passerBy(SKIN.olive, ["short", HAIR.black], "#e8e2d4", DENIM, { beard: true, build: 1.15 }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#8a5a9a", "#2f3a5a", {
    headwear: { style: "headscarf", colour: "#e8b0a0" },
    skirt: "long",
    glasses: true,
  }),
  passerBy(SKIN.dark, ["braids", HAIR.black], "#f0c030", BLACK, { height: 1.05 }),
  passerBy(SKIN.pale, ["long", HAIR.blonde], "#26262c", "#7a2f3a", { skirt: "short" }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#5a7a3a", BLACK, {
    headwear: { style: "turban", colour: "#2f5aa8" },
    beard: true,
    height: 1.06,
  }),
  passerBy(SKIN.dark, ["short", HAIR.black], "#d2573f", DENIM, { aid: "wheelchair", beard: true }),
  passerBy(SKIN.light, ["bald", HAIR.brown], "#4a8aa8", "#5a4a3a", { build: 1.25, glasses: true }),
  passerBy(SKIN.olive, ["bun", HAIR.brown], "#d86a9a", DENIM, { height: 0.93 }),
  passerBy(SKIN.deep, ["short", HAIR.white], "#6a5a4a", "#3a3a42", {
    headwear: { style: "cap", colour: "#4a4a52" },
    old: true,
    aid: "stick",
  }),
  passerBy(SKIN.pale, ["short", HAIR.ginger], "#3f8a4f", DENIM, { height: 0.9 }),
  passerBy(SKIN.light, ["long", HAIR.black], "#7ab0d8", "#e8e2d4", { build: 0.9 }),
  passerBy(SKIN.olive, ["short", HAIR.grey], "#8a3a2f", BLACK, { aid: "guideDog" }),
  passerBy(SKIN.dark, ["bun", HAIR.black], "#e05a7a", "#3a5a4a", { skirt: "long", build: 1.2 }),
  passerBy(SKIN.pale, ["bob", HAIR.brown], "#c6a02a", "#4a3a5a", { glasses: true, aid: "wheelchair" }),
  passerBy(SKIN.dark, ["short", HAIR.black], "#f4efe4", "#7a7466", { height: 1.08 }),
  passerBy(SKIN.light, ["long", "#d05a9a"], "#3a3a46", DENIM, { height: 0.96 }),
  passerBy(SKIN.olive, ["bob", HAIR.black], "#6ab04a", "#2f3a5a", { skirt: "short" }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#d9b040", DENIM, { beard: true, glasses: true }),
  passerBy(SKIN.pale, ["short", HAIR.blonde], "#a83a8a", BLACK, { build: 1.1 }),
  passerBy(SKIN.deep, ["long", HAIR.black], "#4a6ad0", "#e8e2d4", { height: 1.04 }),
  passerBy(SKIN.light, ["short", "#3f9ad0"], "#e8a03a", "#34343c", { height: 0.98, build: 0.88 }),
  passerBy(SKIN.brown, ["braids", HAIR.black], "#c24a4a", DENIM, { glasses: true, height: 0.95 }),
  passerBy(SKIN.olive, ["long", HAIR.brown], "#f0d8c0", "#5a7a5a", { skirt: "long" }),
  passerBy(SKIN.dark, ["bald", HAIR.black], "#5a4a8a", "#4a4a5a", { beard: true, build: 1.2, height: 1.05 }),
  passerBy(SKIN.pale, ["bun", HAIR.ginger], "#2f7a8a", BLACK, { glasses: true }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#e07a4a", "#4a4a3a", { build: 1.18 }),
  passerBy(SKIN.light, ["short", HAIR.grey], "#7a8a5a", "#5a4a3a", { old: true, beard: true }),
  passerBy(SKIN.deep, ["bun", HAIR.black], "#f2c4d0", DENIM, { height: 1.03 }),
  passerBy(SKIN.olive, ["long", HAIR.black], "#7a2f5a", BLACK, { skirt: "long", glasses: true }),
  passerBy(SKIN.pale, ["short", "#5ab04a"], "#26262c", "#7a7466", { height: 1.07, build: 0.88 }),
  passerBy(SKIN.dark, ["afro", HAIR.black], "#d84a3a", "#2f3a5a", { height: 0.98, aid: "whiteCane" }),
  passerBy(SKIN.brown, ["bob", HAIR.brown], "#8ac0a0", "#5a3a5a", { skirt: "short" }),
  passerBy(SKIN.light, ["short", HAIR.brown], "#e8e2d4", BLACK, { beard: true, height: 1.09 }),
  passerBy(SKIN.olive, ["bald", HAIR.grey], "#3a6a9a", "#7a7466", { old: true, build: 1.2, height: 0.96 }),
  passerBy(SKIN.deep, ["short", HAIR.black], "#f0a030", BLACK, { glasses: true, build: 0.9 }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#4a3a6a", "#3a3a42", {
    headwear: { style: "headscarf", colour: "#5ab0b8" },
    skirt: "long",
    height: 0.95,
  }),
  passerBy(SKIN.pale, ["long", HAIR.brown], "#d0703f", DENIM, { height: 1.02 }),
  passerBy(SKIN.dark, ["short", HAIR.black], "#5a9a5a", "#34343c", {
    headwear: { style: "cap", colour: "#c0392f" },
    height: 1.04,
  }),
  passerBy(SKIN.light, ["bun", HAIR.blonde], "#9a7ac0", "#e8e2d4", { build: 1.15 }),
  passerBy(SKIN.olive, ["short", HAIR.brown], "#b0b8c0", DENIM, { glasses: true, aid: "wheelchair" }),
  passerBy(SKIN.deep, ["braids", HAIR.black], "#3ab07a", BLACK, { skirt: "short", height: 1.05 }),
  passerBy(SKIN.pale, ["bob", HAIR.white], "#c85a7a", "#5a5a6a", { old: true, glasses: true, height: 0.92 }),
  passerBy(SKIN.brown, ["long", HAIR.black], "#f4d35a", "#3a5a8a", { build: 1.1 }),
  passerBy(SKIN.light, ["short", HAIR.black], "#2f3a5a", "#7a5a3a", { beard: true, build: 1.12, height: 0.97 }),
];

/** Everybody stood about elsewhere, in the order of STANDERS. */
export const STANDER_PEOPLE: Person[] = [
  passerBy(SKIN.brown, ["bob", HAIR.black], "#3aa0a0", "#5a3a2a", { skirt: "short" }),
  passerBy(SKIN.pale, ["short", HAIR.brown], "#d8c8a8", "#3a4a3a", { beard: true, glasses: true }),
  passerBy(SKIN.light, ["short", HAIR.white], "#5a7ab0", "#6a6a6a", { old: true }),
  passerBy(SKIN.deep, ["bob", HAIR.grey], "#c0702a", "#4a2a4a", { skirt: "long", old: true, height: 0.94 }),
  passerBy(SKIN.olive, ["short", HAIR.black], "#2a2a32", DENIM, { height: 1.07 }),
  passerBy(SKIN.dark, ["long", HAIR.black], "#f08a8a", BLACK, { height: 0.97 }),
  passerBy(SKIN.pale, ["long", HAIR.ginger], "#4a8a6a", "#34343c"),
  passerBy(SKIN.brown, ["short", HAIR.black], "#9a4a2a", "#5a5a4a", { build: 1.15 }),
  passerBy(SKIN.dark, ["short", HAIR.grey], "#4a7a9a", "#4a4a3a", { beard: true, glasses: true }),
  passerBy(SKIN.pale, ["bun", HAIR.blonde], "#e0a0b8", DENIM, { height: 0.96 }),
  passerBy(SKIN.olive, ["short", HAIR.white], "#6a4a3a", "#34343c", { old: true }),
  passerBy(SKIN.light, ["bob", HAIR.brown], "#5aa05a", "#4a3a5a", { glasses: true, build: 1.12 }),
  passerBy(SKIN.deep, ["bald", HAIR.black], "#d8b03a", BLACK, { height: 1.06 }),
  passerBy(SKIN.brown, ["bun", HAIR.black], "#b04a8a", "#e8e2d4", { build: 0.92 }),
  passerBy(SKIN.pale, ["short", HAIR.black], "#8a2f2f", DENIM, { beard: true, height: 1.03 }),
  passerBy(SKIN.dark, ["long", HAIR.brown], "#5a6ad0", "#3a3a42", { skirt: "long" }),
];

/** In charge of the gravy, and not coping. */
export const COOK_LOOK: Person = passerBy(SKIN.brown, ["bun", HAIR.grey], "#f4f4f0", "#3a3a42", { build: 1.2, glasses: true });

/** Two at each of PICNICS, in order. */
export const PICNIC_PEOPLE: Person[] = [
  passerBy(SKIN.deep, ["short", HAIR.black], "#e8c84a", DENIM, { beard: true }),
  passerBy(SKIN.pale, ["long", HAIR.ginger], "#3a8a7a", "#5a4a3a", { height: 0.97 }),
  passerBy(SKIN.olive, ["bob", HAIR.brown], "#d86a4a", BLACK, { build: 1.1 }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#6a8ad0", "#4a4a3a", { glasses: true, height: 1.05 }),
];

/** Trick-or-treaters, in two gangs of three. */
export const KID_LOOKS: Person[] = [
  passerBy(SKIN.pale, ["short", HAIR.brown], "#4a8aa8", DENIM, { height: 0.62 }),
  passerBy(SKIN.dark, ["braids", HAIR.black], "#d86a9a", BLACK, { height: 0.56 }),
  passerBy(SKIN.olive, ["short", HAIR.black], "#3f8a4f", DENIM, { height: 0.66 }),
  passerBy(SKIN.brown, ["long", HAIR.black], "#e0702f", BLACK, { height: 0.6 }),
  passerBy(SKIN.light, ["short", HAIR.blonde], "#8a5a9a", DENIM, { height: 0.55 }),
  passerBy(SKIN.deep, ["short", HAIR.black], "#f0c030", BLACK, { height: 0.64 }),
];
