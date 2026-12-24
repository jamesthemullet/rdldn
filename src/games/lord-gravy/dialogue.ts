// Every word the player reads in a conversation lives here, so jokes can change without
// touching game code. Lines in “curly quotes” about real pubs must be quotes from the review.
// Don't invent anything about a pub.

export type Conversation = { speaker: string; lines: string[]; reviewSlug?: string };

const money = (pounds: number) => `£${pounds}`;

type RoastWords = {
  /** Clues about how good the roast is, shown before the guess. */
  plate: string[];
  /** Shown with the real score. */
  verdict: string;
};
type PubWords = {
  name: string;
  /** What the people inside say, in the order they stand. */
  people: Conversation[];
  wall: Conversation;
  roast?: RoastWords;
};

export const PUB_WORDS: Record<string, PubWords> = {
  "spread-eagle": {
    name: "The Spread Eagle",
    people: [
      {
        speaker: "A punter with opinions",
        lines: [
          "“There were also peas but thankfully I spotted them on the menu so we avoided any kind of diplomatic incident.”",
        ],
      },
      {
        speaker: "A punter with a drink",
        lines: ["“An apple juice for me, a Hells for him.”", "“Yeah, fucking apple juice again.”"],
      },
    ],
    wall: {
      speaker: "A poster of Marx and Engels",
      lines: [
        "“They had a poster of Engels and Marx on the wall towards the toilets, I approve of neither communism or fascism.”",
        "Lord Gravy supports the redistribution of gravy, but only towards himself.",
      ],
    },
    roast: {
      plate: [
        "“The gravy was a good consistency and an appealing flavour, but it did kind of overshadow everything else on the plate.”",
        "“This wasn’t the world’s most inspiring Sunday roast.”",
      ],
      verdict: "“Solid, reliable but not one to travel from outer space to.”",
    },
  },
  "lock-tavern": {
    name: "The Lock Tavern",
    people: [
      {
        speaker: "An Arsenal fan",
        lines: ["“It was quiet, just us and a scattering of Arsenal fans.”", "He is the scattering."],
      },
      {
        speaker: "Another Arsenal fan",
        lines: ["“The meat was quite tough and lacking any real discernible flavour.”", "He means the beef. Probably."],
      },
    ],
    wall: {
      speaker: "A faded gig poster",
      lines: [
        "“The Lock Tavern once was arguably the coolest pub in Britain, renowned for its hedonistic Sundays a good 20 or so years ago.”",
        "“And no, I wasn’t cool enough to go back then.”",
      ],
    },
    roast: {
      plate: [
        "“I was rolling my eyes at the generosity of the gravy, but when I poured it, it was simply water.”",
        "“The Lock Tavern didn’t even bother to try to make roast potatoes. We had potato wedges instead.”",
      ],
      verdict: "“23 fucking pounds this was.”",
    },
  },
  enterprise: {
    name: "The Enterprise",
    people: [
      {
        speaker: "A punter who understands",
        lines: ["“I tried to explain my phobia of peas, and that it could result in some kind of violent reaction.”"],
      },
      {
        speaker: "A punter with nice hair",
        lines: ["“Roasted carrots are the best.”", "Finally, some sense."],
      },
    ],
    wall: {
      speaker: "The way to the toilets",
      lines: ["“Oh yeah, the toilets were pretty good. How stylish are these?”"],
    },
  },
  "lord-southampton": {
    name: "The Lord Southampton",
    people: [
      {
        speaker: "A diner",
        lines: [
          "“Red cabbage annoys the redacted out of me, as it gets everywhere on the plate, and steals the gravy.”",
        ],
      },
      {
        speaker: "A diner with a wellington",
        lines: ["“I’m told the vegan wellington was an 11/10 (yeah, and she’s an accountant).”"],
      },
    ],
    wall: {
      speaker: "Very nice panelling",
      lines: [
        "“It’s a newly refurbished pub, and looks rather gorgeous inside – all wood panelling and dark green wallpaper, proper tables and chairs.”",
      ],
    },
    roast: {
      plate: [
        "“The gravy was delicious. It came in a large boat, and there was absolutely no quibble when we asked for extra.”",
        "“The roast potatoes were on their way to being perfect, but just needed a bit longer in the oven.”",
      ],
      verdict:
        "“When you combine the beef, yorkie and gravy to get that magical trifecta of redacted roast dinner joy – yowsers. It banged.”",
    },
  },
};

export const roastOffer = (id: string, price: number, purse: number): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines: [
    purse >= price
      ? `A roast is ${money(price)}. Lord Gravy has ${money(purse)} and no self-control.`
      : `A roast is ${money(price)}. Lord Gravy has ${money(purse)}. He sniffs somebody else’s until it gets awkward.`,
  ],
});

export const ROAST_ON_ITS_WAY: Conversation = {
  speaker: "Paid for",
  lines: ["Lord Gravy’s roast is on the table by the door. He is walking towards it with purpose."],
};

export const ALREADY_ORDERED: Conversation = {
  speaker: "Steady on",
  lines: ["There is already a roast on the table by the door. One thing at a time."],
};

export const roastEaten = (id: string): Conversation => ({
  speaker: "Lord Gravy tucks in",
  lines: [...(PUB_WORDS[id].roast?.plate ?? []), "What would Lord Gravy score it?"],
});

export const sameAgain = (id: string): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines: ["Same again. Lord Gravy is full of roast and ready to be unpleasant to vegetables."],
});

const reaction = (bonus: number) => {
  if (bonus >= 8) return "Uncanny. Someone hands him";
  if (bonus >= 4) return "Not bad at all. Someone hands him";
  if (bonus > 0) return "In the right postcode. Someone hands him";
  return "Miles off. Hand the crown back. Nobody gives him anything";
};

export const roastVerdict = (
  id: string,
  guess: number,
  score: number,
  bonus: number,
  reviewSlug: string
): Conversation => ({
  speaker: `The real score: ${score.toFixed(2)}`,
  lines: [
    `He guessed ${guess.toFixed(1)}. ${reaction(bonus)}${bonus > 0 ? ` ${money(bonus)}` : ""}.`,
    PUB_WORDS[id].roast?.verdict ?? "",
  ],
  reviewSlug,
});

/** The mood in the pub, from the first shift to the last and rowdiest. */
const MOODS = [
  "It’s quiet. Everyone is upright and using full sentences.",
  "It’s a bit busier. Somebody has started a story with “no offence, but”.",
  "It’s filling up. A man is explaining cryptocurrency to a coat stand.",
  "It’s lairy. Two people are crying and one of them is happy.",
  "It’s carnage. There is a conga line, and nobody is sure who’s leading it.",
  "It’s feral. They’re singing Angels, and none of them know the verses.",
];

/** Shouted across the room mid-shift. Later shifts unlock the later, drunker ones. */
export const HECKLES = [
  "“Is that a real crown?”",
  "“’Scuse me mate, do you work here?”",
  "“Oi, Gravy! I wasn’t finished with that!”",
  "“I’m not even drunk. YOU’RE drunk.”",
  "“I bloody love you, Gravy.”",
  "“AND THROUGH IT AAAAALL…”",
];

export const jobOffer = (shiftsWorked: number, target: number, wage: number): Conversation => ({
  speaker: `The Enterprise: shift ${shiftsWorked + 1}`,
  lines: [
    ...(shiftsWorked === 0
      ? [
          "“I have been advised that they no longer do roast dinners.” Devastating. But the empties won’t collect themselves.",
          "Walk past a table to grab its glasses, then take them to the bar. Bump into anyone and you drop the lot.",
        ]
      : []),
    `${MOODS[Math.min(shiftsWorked, MOODS.length - 1)]} Get ${target} glasses to the bar in time for ${money(wage)}.`,
  ],
  reviewSlug: "enterprise-public-house-camden",
});

export const jobDone = (earned: number, target: number, didHitTarget: boolean): Conversation => ({
  speaker: didHitTarget ? "Shift done" : "Time, please",
  lines: [
    didHitTarget
      ? `All ${target} glasses, and the full ${money(earned)}. They want him back. It will be worse next time.`
      : earned > 0
      ? `Not quite ${target}. Lord Gravy gets ${money(earned)}, and his dignity is on the floor with the broken glass.`
      : "Lord Gravy earned nothing whatsoever. A career in middle management beckons.",
  ],
});

export const SIGNS: Record<string, Conversation> = {
  "camden-town": {
    speaker: "Camden Town station",
    lines: [
      "Northern line: severe delays, because it is Sunday. It is always Sunday.",
      "Customers are advised to walk, or to lower their expectations of life generally.",
    ],
  },
  "chalk-farm": {
    speaker: "Chalk Farm station",
    lines: ["No chalk. No farm. No sodding trains."],
  },
  canal: {
    speaker: "Regent’s Canal",
    lines: [
      "“I would say I enjoyed the walk along the canal from King’s Cross but it was full of aggressive joggers.”",
    ],
  },
};

export const INTRO: Conversation = {
  speaker: "Sunday. Camden Town.",
  lines: [
    "Lord Gravy wants a roast. Between him and lunch: a dead Northern line, a load of evil peas and £10 to his name.",
    "That won’t buy a roast round here. Over the bridge, The Enterprise needs its empties collecting.",
    "Peas have no business on a roast dinner. You have a ladle. You know what to do.",
  ],
};

export const nightBus = (fare: number, by: "peas" | "gravy"): Conversation => ({
  speaker: "The night bus",
  lines: [
    by === "peas"
      ? "Beaten up by peas. Actual peas. Lord Gravy wakes on the top deck with a stranger’s kebab on his knee."
      : "Nearly drowned by gravy with the consistency of tap water. Lord Gravy wakes on the top deck, damp and livid.",
    fare > 0
      ? `The bus has dumped him somewhere inconvenient. He is ${money(fare)} lighter and refuses to discuss it.`
      : "The bus has dumped him somewhere inconvenient. He was already skint, so there was nothing to take.",
  ],
});

/** Short lines that flash up mid-action. One is picked at random. */
export const QUIPS = {
  peaSquashed: ["Mushy.", "Not on my plate.", "Pea off.", "Give peas no chance.", "Splat."],
  tin: ["Granules! Go and thicken something."],
  tooWatery: ["Straight through it. It needs granules.", "That’s just water. Find some granules."],
  thickened: ["It’s thickening! Hit it again!"],
  gravyBeaten: ["Now that’s a gravy.", "Reduced.", "Stick that in your boat."],
  delivered: ["Kerching.", "Lovely stuff."],
  forgotDinner: ["Not without that roast."],
  smashed: ["WAHEEEEY!", "Smash. The whole pub cheers."],
};
