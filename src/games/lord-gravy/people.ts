// Who is who, and what they look like. London as it is, and nobody is the punchline for who they are.
// No graphics in here: person-model.ts turns these descriptions into something to look at.

type Hair = "short" | "bob" | "long" | "braids" | "afro" | "bun" | "bald";

export type Person = {
  skin: string;
  hair: { style: Hair; colour: string };
  top: string;
  /** Trousers, unless there is a skirt. */
  bottom: string;
  skirt?: "short" | "long";
  sleeves?: string;
  /** How wide, where 1 is average. */
  build?: number;
  /** How tall, where 1 is average. */
  height?: number;
  /** Stoops a little. */
  old?: boolean;
  beard?: boolean;
  glasses?: boolean;
  headwear?: { style: "headscarf" | "turban" | "cap"; colour: string };
  aid?: "wheelchair" | "stick" | "guideDog";
  drink?: "pint" | "juice";
};

const SKIN = {
  pale: "#f3cfb3",
  light: "#e3ad85",
  olive: "#c98d62",
  brown: "#a06a43",
  dark: "#7a4a2c",
  deep: "#54321f",
};
const HAIR = {
  black: "#1f1613",
  brown: "#4a2a12",
  blonde: "#d9b25c",
  ginger: "#b8511f",
  grey: "#a9a6a0",
  white: "#ece8df",
};
const DENIM = "#34496b";
const BLACK = "#26262c";
const ARSENAL = { top: "#d2272f", sleeves: "#f4efe4" };

/** The people inside each pub, in the order of PEOPLE_SPOTS. */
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
  hair: { style: "short", colour: HAIR.grey },
  top: "#d5f02e",
  bottom: "#22262e",
  glasses: true,
};
