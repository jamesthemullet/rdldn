// The Great Roast Mix-Up: four plates, four customers and no order slip.
// No graphics, DOM or storage in here, so every version of the puzzle can be tested.

export const DISHES = ["beef", "lamb", "chicken", "nut roast"] as const;
export type Dish = (typeof DISHES)[number];
const SEATS = DISHES.length;

/** What a customer is prepared to say. It's always true, but never the whole story. */
export type Clue =
  | { kind: "not"; dish: Dish }
  | { kind: "either"; dish: Dish; other: Dish }
  | { kind: "nextTo"; dish: Dish }
  | { kind: "notNextTo"; dish: Dish }
  | { kind: "atAnEnd"; dish: Dish }
  | { kind: "leftOf"; dish: Dish; other: Dish };
const KINDS: Clue["kind"][] = ["not", "either", "nextTo", "notNextTo", "atAnEnd", "leftOf"];

/** Who ordered what, from the left. */
export type Order = Dish[];

export const isTrue = (clue: Clue, seat: number, order: Order): boolean => {
  const { kind, dish } = clue;
  const at = order.indexOf(dish);
  switch (kind) {
    case "not":
      return at !== seat;
    case "either":
      return at === seat || order[seat] === clue.other;
    case "nextTo":
      return Math.abs(at - seat) === 1;
    case "notNextTo":
      return Math.abs(at - seat) !== 1;
    case "atAnEnd":
      return at === 0 || at === SEATS - 1;
    case "leftOf":
      return at < order.indexOf(clue.other);
  }
};

const everyOrder = (dishes: readonly Dish[]): Order[] =>
  dishes.length === 0
    ? [[]]
    : dishes.flatMap((dish) => everyOrder(dishes.filter((other) => other !== dish)).map((rest) => [dish, ...rest]));
const ORDERS = everyOrder(DISHES);

/** Every order that fits what they've said. A fair puzzle has one. */
export const answersTo = (clues: Clue[]) =>
  ORDERS.filter((order) => clues.every((clue, seat) => isTrue(clue, seat, order)));

/** The same numbers every time for the same seed, so a saved puzzle doesn't change. */
const createRandom = (seed: number) => {
  let state = seed * 7919 + 1;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
};

/** How many versions there are. The tests go through the lot. */
export const PUZZLES = 200;

export const makePuzzle = (seed: number): { order: Order; clues: Clue[] } => {
  const random = createRandom(seed);
  const pick = <T>(from: readonly T[]) => from[Math.floor(random() * from.length)];
  const shuffle = <T>(from: readonly T[]) => {
    const left = [...from];
    return from.map(() => left.splice(Math.floor(random() * left.length), 1)[0]);
  };
  const order = pick(ORDERS);
  for (;;) {
    // Four different sorts of clue, so that it never sounds like a form.
    const clues = shuffle(KINDS)
      .slice(0, SEATS)
      .map((kind): Clue => {
        const [dish, other] = shuffle(DISHES);
        return kind === "either" || kind === "leftOf" ? { kind, dish, other } : { kind, dish };
      });
    if (!clues.every((clue, seat) => isTrue(clue, seat, order))) continue;
    if (answersTo(clues).length === 1) return { order, clues };
  }
};

const STAGES = ["new", "on", "done"] as const;
export type MixUpSave = {
  seed: number;
  stage: (typeof STAGES)[number];
  /** What is in front of each customer, from the left. */
  served: (Dish | null)[];
};
export type MixUp = MixUpSave & { order: Order; clues: Clue[] };

export const createMixUp = (save?: MixUpSave, random: () => number = Math.random): MixUp => {
  const seed = save?.seed ?? Math.floor(random() * PUZZLES);
  return { seed, stage: save?.stage ?? "new", served: save?.served ?? DISHES.map(() => null), ...makePuzzle(seed) };
};

export const toMixUpSave = ({ seed, stage, served }: MixUp): MixUpSave => ({ seed, stage, served });

/** Reads a save made by toMixUpSave. Anything damaged is ignored, so the puzzle starts again. */
export const parseMixUpSave = (raw: string | null): MixUpSave | undefined => {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof MixUpSave, unknown>> | null;
    const stage = STAGES.find((name) => name === data?.stage);
    if (!data || !stage || !Array.isArray(data.served)) return undefined;
    const { seed, served } = data;
    if (typeof seed !== "number" || !Number.isInteger(seed) || seed < 0 || seed >= PUZZLES) return undefined;
    const plates = DISHES.map((_, seat) => DISHES.find((dish) => dish === served[seat]) ?? null);
    const given = plates.filter(Boolean);
    return { seed, stage, served: new Set(given).size === given.length ? plates : DISHES.map(() => null) };
  } catch {
    return undefined;
  }
};

/** Puts a plate in front of somebody. If it was in front of somebody else, the two swap. */
export const serve = ({ served }: MixUp, seat: number, dish: Dish) => {
  const from = served.indexOf(dish);
  if (from >= 0) served[from] = served[seat];
  served[seat] = dish;
};

export const platesLeft = ({ served }: MixUp) => served.filter((dish) => dish === null).length;
export const platesRight = ({ served, order }: MixUp) => served.filter((dish, seat) => dish === order[seat]).length;
export const MIX_UP_PAY = 12;
