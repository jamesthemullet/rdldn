// Every word the player reads lives here, so jokes can change without touching game code.
// Lines about real pubs must be quotes from the review. Don't invent anything about a pub.

export type Conversation = { speaker: string; lines: string[]; reviewSlug?: string };

const KITCHEN_CLOSED = "(No roasts in this early build. Lord Gravy is taking it badly.)";

export const CONVERSATIONS: Record<string, Conversation> = {
  "spread-eagle": {
    speaker: "The Spread Eagle",
    lines: [
      "“There were also peas but thankfully I spotted them on the menu so we avoided any kind of diplomatic incident.”",
      KITCHEN_CLOSED,
    ],
    reviewSlug: "the-spread-eagle-camden",
  },
  "lock-tavern": {
    speaker: "The Lock Tavern",
    lines: [
      "“The Lock Tavern didn’t even bother to try to make roast potatoes. We had potato wedges instead.”",
      KITCHEN_CLOSED,
    ],
    reviewSlug: "the-lock-tavern-camden",
  },
  enterprise: {
    speaker: "The Enterprise",
    lines: ["“Whole, nicely done - roasted carrots are the best.”", KITCHEN_CLOSED],
    reviewSlug: "enterprise-public-house-camden",
  },
  "lord-southampton": {
    speaker: "The Lord Southampton",
    lines: [
      "“When you combine the beef, yorkie and gravy to get that magical trifecta of roast dinner joy - yowsers. It banged.”",
      KITCHEN_CLOSED,
    ],
    reviewSlug: "the-lord-southampton-kentish-town",
  },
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
    "Lord Gravy wants a roast. Between him and lunch: a dead Northern line and a load of evil peas.",
    "Peas have no business on a roast dinner. You have a ladle. You know what to do.",
  ],
};

export const nightBus = (fare: number): Conversation => ({
  speaker: "The night bus",
  lines: [
    "Beaten up by peas. Actual peas. Lord Gravy wakes on the top deck with a stranger’s kebab on his knee.",
    fare > 0
      ? `The bus has dumped him somewhere inconvenient. He is £${fare} lighter and refuses to discuss it.`
      : "The bus has dumped him somewhere inconvenient. He was already skint, so there was nothing to take.",
  ],
});

export const PEA_SQUASHED = ["Mushy.", "Not on my plate.", "Pea off.", "Give peas no chance.", "Splat."];
