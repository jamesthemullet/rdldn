// Every word the player reads in a conversation lives here, so jokes can change without
// touching game code. Lines in “curly quotes” about real pubs must be quotes from the review.
// Don't invent anything about a pub.

import type { Comeback } from "./debate";
import type { EventId } from "./events";
import type { DancerId } from "./flamenco";
import { TOO_WOBBLY } from "./gravy-run";
import type { InfluencerId } from "./influencers";
import { RECEIPTS, type Stage } from "./mission";
import { type Hunt, says, stillToAsk, WITNESSES, type Witness } from "./potato-puzzle";
import { PUBS } from "./pubs";
import type { StationId, Trip } from "./trains";
import { TILE_PRICE, TILES_NEEDED } from "./yorkies";

const ANITA_NAME = "Anita Basting";
const RIVAL = "Sir Justin Jugg";


export type Conversation = { speaker: string; lines: string[]; reviewSlug?: string };

export const money = (pounds: number) => `£${Number.isInteger(pounds) ? pounds : pounds.toFixed(2)}`;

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
  /** Stalls don't have walls. */
  wall?: Conversation;
  /** What is on the table, for pubs in EXTRAS. */
  extra?: Conversation;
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
        "“I think there were actually 4 roast potatoes. I must write to the Queen.”",
        "“This wasn’t the world’s most inspiring Sunday roast.”",
      ],
      verdict: "“Solid, reliable but not one to travel from outer space to.”",
    },
    extra: {
      speaker: "A blackboard",
      lines: [
        "“According to the blackboard outside the pub, The Spread Eagle do the best roast dinners in Camden.”",
        "“I mean, who needs bloggers when you have pub blackboards, perhaps the second-most important source of facts after memes?”",
        "There’s a spare one here, and some chalk. If Lord Gravy writes something on it, it’ll be true.",
      ],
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
        "“The Yorkshire pudding was almost certainly from a packet.” Lord Gravy checks it for a barcode.",
      ],
      verdict: "“23 fucking pounds this was.”",
    },
    extra: {
      speaker: "Some old decks",
      lines: [
        "The website calls this place a “poshed up boozer with a punk soul”. “OK… whatever you say.”",
        "They’re covered in dust. There’s one record left, and it’s called Now That’s What I Call Gravy 7.",
      ],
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
    extra: {
      speaker: "Somebody else’s fish and chips",
      lines: [
        "“I had seen some rather awesome-looking fish and chips being delivered to a nearby table (fish and chips on a Sunday – what would Jesus say?)”",
        "Nobody’s looking. Well, the fish is.",
      ],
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
    extra: {
      speaker: "The visitors’ book",
      lines: [
        // All of them from the review, which got a bit carried away.
        "It’s all lords. The Lord Scunthorpe. The Lord Merthyr Tydfil. Lord Slough. Lord Kingston-Upon-Hull. Lord Hartlepool has drawn a monkey.",
        "There’s a space at the bottom. No pen, but there’s plenty of gravy.",
      ],
    },
  },
  "bull-and-last": {
    name: "The Bull & Last",
    people: [
      {
        speaker: "A punter staring at somebody else’s dinner",
        lines: ["“Put me in a fucking gulag, I might have had the fish and chips on a Sunday were it not for you lot.”"],
      },
      {
        speaker: "A punter with wet eyes",
        lines: ["“Good beer, albeit at £6.80 a pint it did make my eyes water.”", "It’s a big glass. It’s mostly tears."],
      },
    ],
    wall: {
      speaker: "A stag",
      lines: [
        "“It is quite magnificent inside. Not in an overtly posh way, but definitely in a relaxed yet somewhat upmarket kind of way.”",
        "The stag looks down at Lord Gravy’s crown. The stag’s is bigger. Nobody mentions it.",
      ],
    },
    roast: {
      plate: [
        "“I could have eaten this forever.” That’s the pork belly.",
        "“Roast potatoes were predictably repugnante.”",
        "“It was quite thin and watery.” That’s the gravy. “Yet it was very flavoursome in a meat stock kinda way.”",
        "There’s also sauerkraut with bits of sausage in it. “Imagination on a roast dinner is almost as rare as good roast potatoes.”",
      ],
      verdict: "“With good roast potatoes it would have been in the mid to high 8’s.”",
    },
    extra: {
      speaker: "A forking long fork",
      lines: [
        "“And I just want to give a shout out to the size of the fork. Look at the length of those prongs.”",
        "“FORKING HELL.”",
        "Lord Gravy picks it up, has a swing and puts it back. It’s no use to a man of gravy. It’s got holes in it.",
      ],
    },
  },
  "michael-nadra": {
    name: "Michael Nadra",
    people: [
      {
        speaker: "A diner on their own",
        lines: ["“Pretty sure I was the only person inside wearing shorts.”", "Lord Gravy is in tights and a cape. He says nothing."],
      },
      {
        speaker: "A diner with principles",
        lines: ["“But the gravy, sorry, jus is everywhere. It is the soul of roast dinner.”"],
      },
    ],
    wall: {
      speaker: "The darkest corner in London",
      lines: [
        "“Possibly the darkest corner I will ever sit in.”",
        "Lord Gravy puts his hand in. Something in there shakes it.",
      ],
    },
    roast: {
      plate: [
        "“Soft inside with properly crispy outsides – this is pretty much how roast potatoes should be.” The Yorkshire pudding is excellent as well.",
        "“You can feel the but, can’t you?”",
        "“It was definitely a jus.” Lord Gravy has to sit down. He’s already sitting down. He sits further down.",
      ],
      verdict: "“Good gravy (to my personal tastes) and it would easily have been mid 8’s.”",
    },
    extra: {
      speaker: "Extra gravy",
      lines: [
        "“I know, £2.50 for extra gravy. Yes, I did order extra gravy.”",
        "It’s £2.50. For gravy. Lord Gravy has fought wars over less.",
      ],
    },
  },
  guanabana: {
    name: "Guanabana",
    people: [
      {
        speaker: "A diner with some plantain",
        lines: [
          "“Every time I eat plantain, I feel like telling everyone that it is the first time that I’ve eaten it.”",
          "It’s the ninth time. Everyone has been very kind about it.",
        ],
      },
      {
        speaker: "A diner with logic",
        lines: [
          "“I wouldn’t want jerk gravy on my roast dinner every week, but unless I move to Jamaica, I won’t be having jerk gravy on my roast dinner every week.”",
        ],
      },
    ],
    wall: {
      speaker: "A painting of the sea",
      lines: [
        "“These kind of small, independent (ish) restaurants, espousing different food cultures are the heartbeat of our wonderful capital city, at least in my stomach’s opinion.”",
        "Lord Gravy’s stomach would like that on a plaque.",
      ],
    },
    roast: {
      plate: [
        "“This jerk gravy packed a punch.” Lord Gravy can feel his own eyebrows.",
        "“The roast potatoes were edible but weren’t really roast potatoes.” There’s plantain, though.",
        "“The Yorkshire pudding reminded me of the ones you get out of a packet.” His mouth is on fire. He may have to run for a bit.",
      ],
      verdict: "“It was enjoyable to have gravy with a kick to it.”",
    },
    extra: {
      speaker: "Some books",
      lines: [
        "“I know…books in a restaurant. Whatever next?”",
        "There’s a Baking Bible. Lord Gravy reads it from the start. In the beginning, there was batter.",
      ],
    },
  },
  "yorkshire-burrito": {
    name: "Yorkshire Burrito",
    people: [],
    roast: {
      plate: [
        "A whole roast, rolled up in a Yorkshire pudding. Lord Gravy holds it like a newborn.",
        "The potatoes are “actually crispy on the outside and fluffy on the inside”.",
        "Then he dips it in the gravy. “It did seem unusually spicy for gravy though, without being hot.” Hmm.",
      ],
      verdict: "“It was enjoyable, and I’d happily go back for another one tomorrow…if I was in the area, though without the gravy.”",
    },
  },
  "york-albany-squat": {
    name: "York & Albany, under new management",
    people: [
      {
        speaker: "A squatter with a clipboard",
        lines: [
          "“Welcome. We make every decision together here. We’ve been choosing a lampshade since March.”",
          "“You can stay for the vote. It’s only nine hours.”",
        ],
      },
      {
        speaker: "A squatter with a plan",
        lines: ["“It’s going to be a community arts café. Or a library. Or a skate ramp. We’ve got a blackboard.”", "The blackboard says BUY CHALK."],
      },
    ],
    wall: {
      speaker: "A bedsheet with a message on it",
      lines: ["GRAVY IS A RIGHT, NOT A £2.50 EXTRA.", "Lord Gravy reads it twice. He has never felt so seen."],
    },
    extra: {
      speaker: "The washing-up rota",
      lines: [
        "Monday: Moss. Tuesday: Moss. Wednesday: Moss (sorry). Thursday: THE GHOST.",
        "The ghost hasn’t done it either.",
      ],
    },
  },
  "york-albany": {
    name: "York & Albany",
    people: [
      {
        speaker: "A co-commentator",
        lines: ["“Baked potatoes instead of roast potatoes – soft, perhaps fluffy but absolutely not roast potatoes.”"],
      },
      {
        speaker: "Another co-commentator",
        lines: ["“It was southern wanky jus and I think the cream probably improved it.”", "Yes. Cream. On the broccoli. It got in the jus."],
      },
    ],
    wall: {
      speaker: "One solitary television",
      lines: [
        "“York & Albany isn’t really set up to watch the football.”",
        "England are playing. So Lord Gravy is told, by a man standing in front of the screen.",
      ],
    },
    roast: {
      plate: [
        "“GOOOOOOAAAAALLLL – we had roast potatoes!” The referee isn’t sure. He’d better check that screen.",
        "“The yorkie was kind of cardboardy.”",
        "“It was juicy, but it wasn’t £25.00 roast dinner levels of good.” That’s the sirloin.",
      ],
      verdict: "“Broadly speaking, the roast dinner at York & Albany was decent.”",
    },
    extra: {
      speaker: "The VAR screen",
      lines: [
        "“Hang on, we need to check VAR.”",
        "“Ah, no. On closer inspection this has been ruled out as baked potatoes.”",
        "NO POTATO. Lord Gravy runs at the screen drawing a rectangle in the air and gets a yellow card.",
      ],
    },
  },
  devonshire: {
    name: "The Devonshire",
    people: [
      {
        speaker: "Somebody with a booking",
        lines: [
          "“The Devonshire has always been fully booked. Always. Even for a Monday afternoon at 3pm, let alone a Sunday roast.”",
          "“10:30am on a Thursday, remember.” They say it slowly, like a wizard.",
        ],
      },
      {
        speaker: "Somebody staring at the meat",
        lines: ["“A spot for drooling over the beef being cut.”", "There’s already a puddle. Some of it is Lord Gravy’s."],
      },
    ],
    wall: {
      speaker: "A list of famous visitors",
      lines: [
        "“And then there are all the famous people who have popped in, Margot Robbie, Ed Sheeran, Bono and now, Lord Gravy.”",
        "He reads the last name out again, louder, and waits for the applause.",
      ],
    },
    roast: {
      plate: [
        "“The standard three roast potatoes, though all sizeable. Not quite perfect though – almost too crispy on the outside and a touch of cooked-earlier about them too.”",
        "“Finally (yeah fuck the peas) was the gravy. And it was also at high levels of excellence.”",
      ],
      verdict: "“There isn’t really anything to complain about.” Lord Gravy looks lost.",
    },
    extra: {
      speaker: "A bread roll",
      lines: [
        "“Our lunch started with a bread roll – as soft, squishy and freshly-cooked as I dream those packs of 6 at Sainsbury’s are”",
        "“Properly salty butter too – and amazingly, actually enough butter for all of us.”",
        "Lord Gravy puts one in his crown for later, and one in the other side for balance.",
      ],
    },
  },
  "blacklock-soho": {
    name: "Blacklock",
    people: [
      {
        speaker: "Half of a first date",
        lines: ["“Because why would you want to date someone that doesn’t love Blacklock?”", "The other half has ordered a salad. There won’t be a second date."],
      },
      {
        speaker: "Somebody with a pint of bitter",
        lines: ["“One even went to the local Sam Smith’s pub to get my dad a pint of bitter. Now that is wow service.”", "Lord Gravy asks if they’d also pop to Hull for a pattie."],
      },
    ],
    wall: {
      speaker: "A chalkboard",
      lines: [
        "“…oh crap, just remembered that not using the word blackboard makes me a Marxist now”",
        "Lord Gravy looks behind it for Engels.",
      ],
    },
    roast: {
      plate: [
        "“The roast potatoes were close to perfection – maybe you could argue that they were even a tad too crispy if you were really, really fucking pedantic”",
        "“Alas, you didn’t need to be a pedant to conclude that the Yorkshire pudding was too crispy – too crispy and somewhat burnt tasting too.”",
        "“This is still very good gravy.”",
      ],
      verdict: "“Gravy was excellent, roast potatoes were sex, cauliflower cheese was top notch” Lord Gravy asks the potatoes if they’re seeing anyone.",
    },
    extra: {
      speaker: "The cheesecake",
      lines: ["“Oh and the cheesecake…”", "“Absolutely amazingly gorgeous still.”", "Lord Gravy fixes his crown, leans on the table and asks if it comes here often."],
    },
  },
  sussex: {
    name: "Sussex Bar & Restaurant",
    people: [
      {
        speaker: "Somebody with a whole table",
        lines: ["“They were rather quiet for Soho, with plenty of free tables”", "Lord Gravy sits at four of them, to help."],
      },
      {
        speaker: "Somebody with a hangover",
        lines: ["“I’d had a beer or 10 the day before and was a tad wobbly still”", "Please could Lord Gravy put the ladle down. It’s very shiny."],
      },
    ],
    wall: {
      speaker: "The menu",
      lines: [
        "“Pork or lamb were the solo roasts at £26.00 each, sirloin sharer was £70.00 and the beef wellington sharer was £84.00.”",
        "“5 accomplices this week, and guess how many of them were up for sharing a beef wellington? Yep, I ordered the pork.”",
        "Lord Gravy would share one. He’d have the inside and the outside.",
      ],
    },
    roast: {
      plate: [
        "“Only two roast potatoes, and not quite crispy on the outside”",
        "“Despite the minor crackling disappointment, the pork was really tender, full of flavour and really rather ace.”",
        "“Finally, the gravy was silky, sticky and meaty – one of those gravies that really bring everything together.”",
      ],
      verdict: "“High praise for high quality.”",
    },
    extra: {
      speaker: "A very fancy Yorkshire pudding",
      lines: [
        "“A Yorkshire pudding filled with bone marrow.”",
        "“the combination of bone marrow and crispy yorkie was dreamy”",
        "Every dog in Soho has just sat up.",
      ],
    },
  },
  "ember-yard": {
    name: "Ember Yard",
    people: [
      {
        speaker: "Somebody having everything",
        lines: ["“So, on the menu was…todo (it means everything en Español, not to-do).”", "Lord Gravy ticks it off his to-do list anyway."],
      },
      {
        speaker: "A traditionalist",
        lines: ["“No Yorkshire pudding. I mean…have you ever had a Yorkshire pudding in Spain?”", "Lord Gravy has. He’d smuggled it through customs in his crown."],
      },
    ],
    wall: {
      speaker: "ASADO DOMINGO",
      lines: [
        "“Nobody educated in British schools has a clue what ‘domingo’ means, let alone ‘asado’.”",
        "Lord Gravy is fairly sure Domingo is the one who sings.",
      ],
    },
    roast: {
      plate: [
        "“So they were deep fried potatoes like you get for potatoes bravas – they are not traditional roast potatoes.”",
        "“So the chicken was superb – a baby chicken yet plump and you could tell it was a quality cut.”",
        "“You could taste the paprika, and it was just melt in your mouth.” That’s the chorizo. On a ROAST. Lord Gravy has to sit down, and he’s already sitting down.",
        "“It was a red wine gravy, quite thick”",
      ],
      verdict: "“All the meat was exceptional at Ember Yard.” Lord Gravy shouts “OLÉ” and knocks over a candle.",
    },
    extra: {
      speaker: "A very expensive can",
      lines: [
        "“£6.50 for a CAN of session IPA. España this was not. Effectively £11.18 a pint.”",
        "Lord Gravy turns it upside down, in case the rest is stuck.",
      ],
    },
  },
  lescargot: {
    name: "L’Escargot",
    people: [
      {
        speaker: "Somebody who hates cabbage",
        lines: ["“The cabbage was stand-out – so buttery in feel, and just glorious to taste.”", "There’s cabbage on their chin. They’d like that kept quiet."],
      },
      {
        speaker: "Somebody ordering in French",
        lines: ["“Can you tell I got a B in GCSE French?”", "They’ve just asked the waiter where the swimming pool is."],
      },
    ],
    wall: {
      speaker: "Somebody else’s review",
      lines: [
        "“On the way out, I saw Jay Rayner’s review on the wall, which made me wonder how many places have printed up my review and put it on the wall. Zero? Maybe less?”",
        "Lord Gravy happens to have his own with him. And a hammer.",
      ],
    },
    roast: {
      plate: [
        "“The yorkie is fluffy inside!”",
        "“That said, they were decent enough – a mixture of textures, some soft, some crispy, sometimes a little dry.” That’s the potatoes.",
        "“it had close to the perfect consistency, but I wasn’t massively keen on the tomato-base flavour, nor the slight tang.” That’s the gravy.",
      ],
      verdict: "“The beef rib was outstanding, as were the vegetables. Yet the roasties were improvable”",
    },
    extra: {
      speaker: "The snails",
      lines: ["“And oui, the snails were better than in Paris. I merde you not.”", "One of them is making a run for it. It should reach the door by Thursday."],
    },
  },
  temper: {
    name: "Temper",
    people: [
      {
        speaker: "Somebody watching the fire",
        lines: ["“It was lively, it was noisy, it was dark and it smelt beautiful.”", "That’s how Lord Gravy describes himself on dating profiles."],
      },
      {
        speaker: "Somebody still thinking about the gravy",
        lines: ["“The gravy was sexual.”", "They need a minute. They’ve asked for the window to be opened. It’s a basement."],
      },
    ],
    wall: {
      speaker: "A review from the future",
      lines: [
        "It’s dated 2026. “In 2017, they didn’t even have roast potatoes (except on their Instagram posts).”",
        "“5 roast potatoes. Yes, 5. This is not within acceptable parameters.”",
        "Lord Gravy asks if he can wait here for nine years.",
      ],
    },
    roast: {
      plate: [
        "“The smoked flavour was sensational, and by this point I was feeling pretty damn horny.” That’s the lamb. Lord Gravy crosses his legs.",
        "“The biggest controversy was having potato dauphinoise instead of roast potatoes.”",
        "“there was some kind of bright yellow thing.” Nobody has ever found out what.",
        "“I haven’t had a better gravy in London.”",
      ],
      verdict: "“I cannot give top score for a roast dinner without roast potatoes, no matter how amazing the gravy was.”",
    },
    extra: {
      speaker: "A potato dauphinoise",
      lines: ["“I WANT MY ROAST POTATOES BACK.”", "The dauphinoise says nothing. It’s French, and it’s heard worse."],
    },
  },
  "ganton-arms": {
    name: "The Ganton Arms",
    people: [
      {
        speaker: "Somebody off the train from Hull",
        lines: ["“Gosh why are Sundays so complicated when your football team is in the Premier League?”", "Lord Gravy supports Bisto. They’ve never been relegated."],
      },
      {
        speaker: "Somebody who has been waiting",
        lines: ["“And then we waited.”", "They were clean-shaven when they ordered. So was she."],
      },
    ],
    wall: {
      speaker: "Soho’s finest roasts, in order",
      lines: [
        "“Soho’s finest roast dinner, don’t you know.”",
        "“Except for Sussex Bar & Restaurant. And except for The Devonshire. And Blacklock.”",
        "It carries on round the corner and into the toilets.",
      ],
    },
    roast: {
      plate: [
        "“The carrot was huge, but hugely cooked earlier and a bit on the chilly side to eat.” Lord Gravy has had the same said about him.",
        "“Except for the fact that the crackling was sooooo salty.” He drinks the flower vase.",
        "“Finally the gravy – thick gravy, woohoo! But aniseed-flavoured again – WASTED.”",
      ],
      verdict: "“the pork belly was structurally and texturally perfect” Lord Gravy taps it, and says it would hold up a small bridge.",
    },
    extra: {
      speaker: "A large Malbec",
      lines: ["“not quite Tesco Express levels of naff, but it certainly wasn’t good.”", "Lord Gravy sniffs it. It sniffs him back. Neither of them is keen."],
    },
  },
  "cafe-kitty": {
    name: "Café Kitty",
    people: [
      {
        speaker: "A parent of toddlers",
        lines: ["“If I wanted entertaining by children whilst eating a roast dinner, I would go to a Hungry Horse pub.”", "Lord Gravy has been asked to leave a Hungry Horse. By the horse."],
      },
      {
        speaker: "Somebody who found the place",
        lines: ["“strangely located on the first floor of a theatre with no sign outside”", "They only came in for a wee. That was in March."],
      },
    ],
    wall: {
      speaker: "THIS WAY TO THE TOILETS",
      lines: ["“for some reason the theatre toilets involve walking through Café Kitty.”", "A queue of very small people goes past. One of them salutes him."],
    },
    roast: {
      plate: [
        "“MAKE CAULIFLOWER CHEESE with GRATED CHEESE AGAIN.”",
        "“mine was distinctly chewy and fatty” That’s the beef. Lord Gravy says at least they’ve got something in common.",
        "“the gravy was just pretty watery, both in terms of viscosity and flavour.” He looks into it and sees his own sad face.",
      ],
      verdict: "“The Yorkshire pudding looked overwhelming, but I’d say it was probably the best part of the roast dinner.”",
    },
    extra: {
      speaker: "A very small piano",
      lines: ["Lord Gravy plays something from the heart. It’s Chopsticks. It takes eleven minutes.", "“the waiter/manager glanced a knowing look to us, and closed the lid to the piano.”"],
    },
  },
  "duke-of-wellington": {
    name: "The Duke of Wellington",
    people: [
      {
        speaker: "Somebody in a paper hat",
        lines: [
          "“Beetroot? On a roast dinner?”",
          "They’ve gone pink. So have their teeth, their jumper and a passing Barnaby.",
        ],
      },
      {
        speaker: "Somebody in love",
        lines: [
          "“Arguably the best ball of stuffing that I had ever had in my life”",
          "There was only one. They’ve carved its initials into the table.",
        ],
      },
    ],
    wall: {
      speaker: "A blue plaque",
      lines: [
        "“Welcome to the first ever Roast Dinners in London review.”",
        "This is where it all began. Lord Gravy put the plaque up himself, with the ladle. It’s lasted longer than most of his relationships.",
      ],
    },
    roast: {
      plate: [
        "“But this was top notch, succulent, good quality breast.” That’s the turkey. Lord Gravy asks everybody to grow up.",
        "“Yes – some herbs. DO YOU HEAR THAT ROYAL HERB-FREE BERKSHIRE?” Berkshire doesn’t answer. It’s having a lie down.",
        "“Proper gravy, that matched the meat and actually accompanied what had been cooked.”",
      ],
      verdict: "“It seems moving to London was a good idea.”",
    },
    extra: {
      speaker: "A wonky table",
      lines: [
        "Lord Gravy folds up a beer mat and wedges it under one leg. Now the other three are wonky.",
        "There’s already a note under there, from 2025. “a wobbly table for a wobbly human.”",
        "It goes on. “The Yorkshire pudding was thoroughly shit.” He decides to eat quickly, before 2025.",
      ],
    },
  },
  "mall-tavern": {
    name: "The Mall Tavern",
    people: [
      {
        speaker: "Somebody at the next table",
        lines: [
          "“Cosy, especially if you wanted the champagne-guzzling elder ladies to our left to be able to hear”",
          "They’re so close that Lord Gravy has eaten one of their roast potatoes, and they’ve thanked him.",
        ],
      },
      {
        speaker: "Somebody shouting",
        lines: [
          "“And to think I used to go clubbing every weekend…where I used to complain about it being too quiet.”",
          "Lord Gravy asks them to say that again. They ask him to say THAT again. They’ve been friends for an hour.",
        ],
      },
    ],
    wall: {
      speaker: "Some neon lights",
      lines: [
        "“The venue itself was either rustic, shabby chic or a shit hole – depending on your outlook on life.”",
        "“My kind of place.” Lord Gravy has been called all three, and once by a vicar.",
      ],
    },
    roast: {
      plate: [
        "“And mine was the only one without plenty of gravy.” Lord Gravy checks his own name badge.",
        "“And the ribeye beef was tremendously beautiful.”",
        "“I had two passables and one stale” That’s the potatoes. It’s also his last three dates.",
        "“Thick, meat-stock proper fucking gravy. Yes!” Some more has turned up. It’s almost as if somebody is keeping count.",
      ],
      verdict: "“Symbolically, I’m scoring it a 7.99 out of 10. Mostly due to charging for the extra gravy.”",
    },
    extra: {
      speaker: "The receipt",
      lines: [
        "“Until I saw the receipt – and the £2 charge for ‘stag sauce’.”",
        "Two pounds. For gravy. Lord Gravy has just been charged for his own surname.",
        "He puts the receipt in a frame, to show his grandchildren. Then he remembers why he hasn’t got any.",
      ],
    },
  },
  "cock-and-bottle": {
    name: "The Cock & Bottle",
    people: [
      {
        speaker: "Somebody who thinks it’s Monday",
        lines: [
          "“Actually, this isn’t a Sunday roast review. It’s a bank holiday Monday roast review.”",
          "It’s Sunday. Nobody has the heart to tell them. They’ve already been to work.",
        ],
      },
      {
        speaker: "Somebody with a soft spot",
        lines: [
          "“I did really appreciate the broccoli”",
          "They’ve brought it flowers. It looked at them, then at itself, and said nothing.",
        ],
      },
    ],
    wall: {
      speaker: "Union Jack bunting",
      lines: [
        "“mixing clutter and a lack of design with some proper tables and chairs, and Union Jack bunting.”",
        "Lord Gravy salutes it. He doesn’t know how you’re meant to stop, so he’ll be drinking left-handed.",
      ],
    },
    roast: {
      plate: [
        "“They provided 4 roast potatoes! All super soft and squishy, one was almost a new potato.”",
        "“The yorkie was fairly fresh – certainly from that day and really rather fluffy.” He tucks it under his chin and shuts his eyes.",
        "“the gravy I really liked at first, thick, bitty, lots of herbs and bones and maybe a hint of mint – but actually it did tire a little on the tongue towards the end.” Women have said the same.",
      ],
      verdict: "“Nothing really stood out as exceptional at The Cock & Bottle, but I guess the yorkie and the broccoli were my favourites.”",
    },
    extra: {
      speaker: "Some very short notes",
      lines: [
        "“Unfortunately all I put in my notes for the parsnips was ‘same with parsnips’. What does this mean? Is this a compliment?”",
        "Three professors are working on it. One has had to go and live by the sea.",
      ],
    },
  },
  "prince-bonaparte": {
    name: "The Prince Bonaparte",
    people: [
      {
        speaker: "Somebody at a birthday",
        lines: [
          "“a flexible venue that can handle the idea of somewhere between 6 and 16 people turning up”",
          "So far it’s two, and one of those only came in to use the toilet. He’s been given a party bag.",
        ],
      },
      {
        speaker: "An expert on beetroot",
        lines: [
          "“I know it’s my job and I should be able to describe beetroot more fluently.”",
          "“OK. It was purple. Happy?”",
        ],
      },
    ],
    wall: {
      speaker: "A business proposal",
      lines: [
        "Somebody with 84 followers would like a free roast, please, in exchange for exposure.",
        "“I am a blogger, not a blagger.” It’s been written across the top, in gravy, in handwriting that Lord Gravy says he doesn’t recognise.",
      ],
    },
    roast: {
      plate: [
        "“The roast potatoes were too large.” Lord Gravy never thought he’d live to say it. He has to be helped to a chair. He’s in a chair.",
        "“it was flaky, dry, chewy and fairly pointless.” That’s the Yorkshire pudding, and also his school report.",
        "“Thankfully the beef was really nice.”",
        "“It certainly wasn’t offensive, we can scratch that idea off.” That’s the gravy. He’s having it put on a card.",
      ],
      verdict: "“Very OK really but nothing more.”",
    },
    extra: {
      speaker: "A review he hasn’t saved",
      lines: [
        "“Not just any old draft, but my birthday roast dinner review draft. Disappeared.”",
        "Lord Gravy presses Save. Then he presses it again. Then once more, in case it was only being polite.",
      ],
    },
  },
  hillgate: {
    name: "The Hillgate",
    people: [
      {
        speaker: "Somebody who meant to be somewhere else",
        lines: [
          "“for some reason I had gone on autopilot to The Mall Tavern”",
          "They haven’t taken their coat off, in case this turns into the right one.",
        ],
      },
      {
        speaker: "Somebody with all their teeth",
        lines: [
          "“quite how do you eat crackling whilst you don’t have top teeth?”",
          "They offer to chew it for him. Lord Gravy thinks about it for slightly too long.",
        ],
      },
    ],
    wall: {
      speaker: "Two menus",
      lines: [
        "“Two menus and different orientations just to make life awkward for my blog.”",
        "Lord Gravy reads the second one sideways, and tries to order the fire exit.",
      ],
    },
    roast: {
      plate: [
        "“For the first time in universal roast dinner history, Lord Gravy ordered the vegetarian wellington.” He’s wearing a napkin over his head, so that nobody can see.",
        "“one long glorious whacking chunk of carrot” The next table has stopped talking.",
        "“watery gravy but quite savoury so I didn’t totally hate it.”",
      ],
      verdict: "“There was nothing I particularly loved, maybe bar the carrot”",
    },
    extra: {
      speaker: "The squash",
      lines: [
        "“It kind of felt dirty in my mouth – like earthy dirty as opposed to fried chicken shop dirty.”",
        "The squash says that’s the nicest thing anybody has said to it all year.",
      ],
    },
  },
  "lion-and-unicorn": {
    name: "The Lion & Unicorn",
    people: [
      {
        speaker: "Somebody who’s given up cauliflower cheese",
        lines: [
          "“so often they are disappointing, mushy cauliflower with no cheese flavour”",
          "There’s a bowl of it in front of them. They didn’t order it. There’s another one on the chair. There’s one in their hood.",
        ],
      },
      {
        speaker: "Somebody saying hello to the dog",
        lines: [
          "“they have an adorable pub dog, Eddie, so ahhhh doggy.”",
          "Lord Gravy bends down to be licked. It goes on for a while. It’s the beard. There’s a whole Tuesday in there.",
        ],
      },
    ],
    wall: {
      speaker: "A picture of an imaginary yacht",
      lines: [
        "“Someone even sold an imaginary yacht for a $67,799.54 loss the other day.”",
        "Lord Gravy offers an imaginary tenner. He’s outbid by an imaginary man.",
        "“there isn’t a roast dinner NFT.” He’s drawn one on a napkin. He’s eaten the napkin.",
      ],
    },
    roast: {
      plate: [
        "“The roast potatoes were reassuringly rubbish.” It’s nice to have something you can rely on.",
        "“Plump, juicy, fat little sausages with perfectly cooked streaky bacon wrapped around.” Lord Gravy looks down at his cummerbund. He feels appreciated.",
        "“Kind of decent really, quite crispy, quite fresh.” The Yorkshire pudding’s having that on its headstone.",
        "“And the gravy was thick. THICK! Like we do up north.” He’s stood up. He’s got his hand on his heart. His other hand’s in the gravy.",
      ],
      verdict: "“this was a surprisingly good roast dinner.”",
    },
    extra: {
      speaker: "The table by the fire",
      lines: [
        "“Yes, right next to the fire. Again.” His crown’s gone soft.",
        "“Why does this always happen to me at the moment?” He turns himself over, so that he’s done on both sides.",
      ],
    },
  },
  oxford: {
    name: "The Oxford",
    people: [
      {
        speaker: "Somebody on a first date",
        lines: [
          "“Why are mountains so funny?” “Because they are hill areas.”",
          "“She told me she loved gravy”, he says. They’ve set a date. Lord Gravy’s the bridesmaid.",
        ],
      },
      {
        speaker: "Somebody with some kale",
        lines: [
          "“when will avocado be on a roast dinner?”",
          "Lord Gravy asks them to say it again, slowly, for the police.",
        ],
      },
    ],
    wall: {
      speaker: "A poster for the newsletter",
      lines: [
        "“The sign-up works, just the redirect page is not valid.”",
        "Lord Gravy’s signed up. It’s sent him to a cupboard. He likes it in there. He’s had two newsletters and a mop.",
      ],
    },
    roast: {
      plate: [
        "“Or slightly roasted potatoes.” Somebody’s shown them a picture of an oven.",
        "“There was one strip of carrot on the plate” He’s named it Keith. He can’t eat Keith. He’s eaten Keith.",
        "“so succulent, rather quite gorgeous.” That’s the pork belly. Lord Gravy gives his own a slap. They’ll let him know when it stops.",
        "“We were promised endless gravy” It’s “little more than what came out of the tap.” He’s run himself a bath.",
      ],
      verdict: "“It isn’t a million miles away from being a very good roast dinner.”",
    },
    extra: {
      speaker: "A little pot of cauliflower cheese",
      lines: [
        "“I really do not understand why this was in a separate pot.” It asked for its own room. The parsnips snore.",
        "“just three mouthfuls though I do have a big mouth.” One mouthful. He’s still got the pot in.",
      ],
    },
  },
  parakeet: {
    name: "The Parakeet",
    people: [
      {
        speaker: "Somebody asking about the wine",
        lines: [
          "“His knowledge of food and wine was exceptional”",
          "They’ve only asked for tap water. He’s told them about the tap. He’s told them about its mother. They’re both in tears.",
        ],
      },
      {
        speaker: "Somebody doing Dry January",
        lines: [
          "“I resisted and had some pink thing.”",
          "It’s got an umbrella in it. It’s June. Nobody’s had the heart to tell them.",
        ],
      },
    ],
    wall: {
      speaker: "Some gorgeous dark wood",
      lines: [
        "“it is rather dark inside.”",
        "Lord Gravy’s been chatting up a panel for ten minutes. It’s a very good listener. It’s got lovely knots.",
      ],
    },
    roast: {
      plate: [
        "“one was quite dry, one was quite burnt” They’re fingerling potatoes, “instead of roast potatoes”. Lord Gravy puts his crown over his heart.",
        "“I could just taste that I was eating smoked meat.” That’s the lamb. It’s tried to give up. It’s on patches.",
        "“it was topped with croutons. Why?” The lamb had them done on holiday.",
        "“The Yorkshire pudding was dry, crispy and a bit tired.” It’s got a big day tomorrow. It’s being a hat.",
      ],
      verdict: "“I did feel a tad underwhelmed by the food”",
    },
    extra: {
      speaker: "An enormous gravy jug",
      lines: [
        "“Look at the size of the gravy jug that The Parakeet had for us” Lord Gravy’s in his trunks. He’s got his armbands on. He’s in.",
        "“it was water.” He gets out. He’s CLEAN. He’ll have to start again.",
      ],
    },
  },
  castle: {
    name: "The Castle",
    people: [
      {
        speaker: "Somebody from the posh bit",
        lines: [
          "“You know, the posh bit where everyone is still complaining that they are surrounded by London.”",
          "They’ve written to the council. They’d like it moved. Not Harrow. London.",
        ],
      },
      {
        speaker: "Somebody holding up some cauliflower",
        lines: [
          "“The complete lack of structure failed what was a reasonable cheesy taste.”",
          "They let go of it. It doesn’t fall over. It just sort of lies down, like a man on a sofa. Lord Gravy lies down next to it.",
        ],
      },
    ],
    wall: {
      speaker: "The clock room",
      lines: [
        "“It has lots of clocks. None of them work.”",
        "Lord Gravy asks what time it is. It’s ten past four. It’s also noon. It’s also a barometer.",
        "One of them says it’s Sunday dinner. It’s been saying that since 1974. He’s asked it to marry him.",
      ],
    },
    roast: {
      plate: [
        "“The roast potatoes were simply not cooked enough.” One’s still got a worm in it. He’s called Clive. He’s fine.",
        "“And why did I get a burnt Yorkshire pudding?” Lord Gravy holds a minute’s silence. It’s hard to say how long. It’s the clocks.",
        "“And it had a really strong taste of beef”. It IS beef. He’s so relieved that he’s had to loosen his ruff.",
        "“enough consistency for a southerner” That’s the gravy. He’s from up north. He’s asked it to say something in a proper accent.",
      ],
      verdict: "“Overall a fairly mixed roast. Some good parts – some bad parts.”",
    },
    extra: {
      speaker: "A wild boar sausage roll",
      lines: [
        "“a rather immense wild boar sausage roll nonetheless.” It’s got its own postcode. It’s not a London one, and it’ll tell you so.",
        "Lord Gravy salutes it. It’s flaky at first, but they get there.",
      ],
    },
  },
  "white-horse": {
    name: "The White Horse",
    people: [
      {
        speaker: "Somebody who’s only here for a bit",
        lines: [
          "“I was only living here for a few months, maybe a year or two.”",
          "They’ve been here for seven. They still haven’t unpacked the big pan. Lord Gravy has a little cry about the pan.",
        ],
      },
      {
        speaker: "Somebody with three meats",
        lines: [
          "“an unnecessary confusion of meats.”",
          "The chicken thinks it’s a pig. The pig thinks it’s stuffing. The stuffing’s gone very quiet. It knows something.",
        ],
      },
    ],
    wall: {
      speaker: "A takeaway menu, framed",
      lines: [
        "“the only takeaway I’ve eaten from around here. Albeit far, far too many times.”",
        "Lord Gravy looks at it for ages. He licks the glass. Somebody asks if he’d like a moment. He’d like a bargain bucket.",
      ],
    },
    roast: {
      plate: [
        "“The chicken breast was glorious – resounding in garlic”. Lord Gravy breathes out. A vampire falls off the roof.",
        "“smooth as a double glazing salesman” That’s the mash. He’s bought nine windows and a porch.",
        "“it was crispy and had spent a little time under a heat lamp.” The Yorkshire pudding’s got little white strap marks.",
        "“it could have done to have been thicker. Yeah, it could always do to be thicker to me.” He’s asked for that in his wedding vows.",
      ],
      verdict: "“a proper home-cooked roast dinner.”",
    },
    extra: {
      speaker: "A goodbye card",
      lines: [
        "“Harrow. Goodbye.” Everybody’s signed it. One of them’s put “who?”",
        "Lord Gravy signs it in gravy. It’s run. It looks like he’s been shot. It’s very moving.",
      ],
    },
  },
  "junction-tavern": {
    name: "Junction Tavern",
    people: [
      {
        speaker: "Somebody with a guilty look",
        lines: [
          "“Fishcake on a Sunday. Fishcake at roast club.”",
          "They asked permission first. There was a form. It had to be signed by a carrot.",
        ],
      },
      {
        speaker: "Somebody with a career plan",
        lines: [
          "“Maybe I should give up and become a cheese model.”",
          "“I could sit on a bench all day eating blocks of cheese.” Lord Gravy’s already on the bench. He’s brought his own Cheddar. He’s giving it cheekbones.",
        ],
      },
    ],
    wall: {
      speaker: "An empty picture frame",
      lines: [
        "“It’ll never win best pub of the year award, but it felt homely enough”",
        "It’s where the award would go. Lord Gravy puts his face in it, and holds it there until somebody claps.",
      ],
    },
    roast: {
      plate: [
        "“my steak knife (yes, steak knife for lamb) really struggled to cut them.” Those are the potatoes. One’s gone through a window.",
        "“lamb shank should be at least a tad extraordinary – not just ordinary.” It’s doing its best. It’s got a leg up on most of the plate.",
        "“The outer rim was quite burnt.” That’s the Yorkshire pudding. Lord Gravy crosses his legs.",
        "“The gravy itself was effectively water, with the barest amount of gravy granules.” A duck’s landed in it.",
      ],
      verdict: "“There are many better roast dinners in London.”",
    },
    extra: {
      speaker: "A fishcake",
      lines: [
        "“that is a fine looking fishcake” Lord Gravy looks both ways. He’s a married man. It’s to a ladle, but still.",
        "“Oh, and fishcake lady said her dinner was great.” He gives it his blessing. He gives it some gravy. It’s one of us now.",
      ],
    },
  },
  rotunda: {
    name: "Rotunda",
    people: [
      {
        speaker: "Somebody standing two metres away",
        lines: [
          "“being a software engineer, social distancing is fairly natural to me.”",
          "Lord Gravy takes a step forward. They take a step back. It’s the closest he’s come to dancing in years.",
        ],
      },
      {
        speaker: "Somebody with a very large wine",
        lines: [
          "“I’m always happy to do almost absolutely nothing in exchange for wine”",
          "They swapped tables for the first glass. They’ve now swapped tables nine times, and they’re in somebody else’s boat.",
        ],
      },
    ],
    wall: {
      speaker: "The Sunday Beef Club",
      lines: [
        "It’s £65. “granted there are several courses plus wine for that”",
        "The first rule of Beef Club is that you don’t talk about Beef Club. The second rule is sixty-five quid.",
        "Lord Gravy asks if there’s a Beef Crèche.",
      ],
    },
    roast: {
      plate: [
        "“The three roast potatoes were neither a dream or dreadful.” His mum put that in his birthday card.",
        "“I took one bite of crispy nothingness” That’s the Yorkshire pudding. He drowns it in gravy, and it’s suddenly wonderful. It’s how he does his hair, too.",
        "“It was nicely pink, quite fatty in places – which is my preference.” That’s the lamb. Lord Gravy looks down at himself, and feels seen.",
        "“And the gravy? Thick. Yep, thick gravy.” He’s had to loosen something.",
      ],
      verdict: "“a silky combination that I will remember until at least the next roast dinner.”",
    },
    extra: {
      speaker: "The last toilet rolls",
      lines: [
        "“there were more toilet rolls then people inside.”",
        "It’s from March 2020. Nobody here knows what that means yet. Lord Gravy puts three up his cape, and can’t explain why.",
      ],
    },
  },
  harrison: {
    name: "The Harrison",
    people: [
      {
        speaker: "Some kind of musician",
        lines: [
          "“some kind of musicians plonked themselves and some equipment on the table next to me.”",
          "“One two,” they say. “One two.” They’ve been here since Thursday. Nobody’s told them about three.",
        ],
      },
      {
        speaker: "Somebody dining alone",
        lines: [
          "“does one go by oneself, or does one cancel and let down my 17 readers?”",
          "All seventeen are at the next table, sharing a chip.",
        ],
      },
    ],
    wall: {
      speaker: "A very bold sign",
      lines: [
        "It says this is the best Sunday roast in town. “Quite a claim.”",
        "Lord Gravy’s got a sign like that over his bed. Nobody’s ever backed it up.",
      ],
    },
    roast: {
      plate: [
        "“these were peas locked inside a strong and stable safety case” Sugarsnaps. Lord Gravy puts one hand on the ladle and doesn’t blink.",
        "“arguably the best microwaved roast potatoes ever – delicately crispy on the outside, but cold and quite hard on the inside.” It’s what they’ll put on his headstone.",
        "“The Harrison supplied just one slice of lamb.” He looks under it, in case the others are shy.",
        "“a mint-infused thick gravy – better than most I have ever had”",
      ],
      verdict: "“just how close this came to being a great roast dinner.”",
    },
    extra: {
      speaker: "A microwave",
      lines: [
        "“HELLO MICROWAVE.”",
        "“Ping,” says the microwave. “Ping,” says Lord Gravy. It’s the best conversation he’s had all week.",
      ],
    },
  },
  "old-queens-head": {
    name: "The Old Queen’s Head",
    people: [
      {
        speaker: "Somebody with a beard",
        lines: [
          "“And a high beard ratio.”",
          "They look at Lord Gravy’s beard. They look at the gravy in it. They’ve asked him to stand nearer the door, to bring the average down.",
        ],
      },
      {
        speaker: "Somebody who’s never gonna give up",
        lines: [
          "“Never gonna make you cry. Never gonna say goodbye. Never gonna tell a lie about gravy.”",
          "Lord Gravy’s crying. He wants it played at his funeral, and he’d like the funeral catered.",
        ],
      },
    ],
    wall: {
      speaker: "Something stuffed",
      lines: [
        "“occasional snippets of odd decoration and taxidermy (though that could be my imagination).”",
        "Lord Gravy asks what it’s stuffed with. He asks if there’s any left. It blinks.",
      ],
    },
    roast: {
      plate: [
        "“Three small roast potatoes were supplied” It sounds like something a policeman would read out.",
        "“a big splodge of garlic alioli, tucked right next to the chicken” Nobody ordered it. It’s just got in with him.",
        "“DO NOT POLLUTE MY ROAST.” He’s said it out loud. Somebody’s child has started clapping.",
        "“by the end of the meal, I could only taste salt.” That’s the gravy. A sailor at the bar has gone all misty.",
      ],
      verdict: "“Nothing stood out as excellent, yet, despite Brexit, nothing really stood out as dreadful either.”",
    },
    extra: {
      speaker: "One pea",
      lines: [
        "“Lo and behold – an ill-disciplined pea.” They’d told him “100% there would be no peas.”",
        "Lord Gravy looks at it. It looks at him. Neither of them wants to go first.",
        "He’s put a napkin over it. He can still tell that it’s smiling.",
      ],
    },
  },
  "islington-town-house": {
    name: "The Islington Town House",
    people: [
      {
        speaker: "Somebody looking for the Town Hall",
        lines: [
          "“One of my compadres managed to take himself to Islington Town Hall instead”",
          "This one’s done it the other way round. They came in for a parking permit in March, and they’ve had the pork.",
        ],
      },
      {
        speaker: "Somebody on their ninth play",
        lines: [
          "“Look, if you haven’t already pressed play, this is really going to help.”",
          "It’s the one about ketchup. Lord Gravy knows the arms. He doesn’t know the hips. The hips have gone off by themselves.",
        ],
      },
    ],
    wall: {
      speaker: "A television",
      lines: [
        "“vaguely showing the football.”",
        "It’s nil-nil, or it’s a car park. Lord Gravy shouts “REF!” at it either way.",
      ],
    },
    roast: {
      plate: [
        "“something smells burnt” Lord Gravy checks his cape. It’s not him, for once. It’s the gravy.",
        "He tilts the plate. Everything slides off except the gravy.",
        "“it was one of the best cooked bits of pork belly that I’ve ever had.” It’s been pedestrianised.",
        "“I left 2 and I don’t leave food.” Two potatoes, in there for good. Archaeologists will say it was a ritual.",
      ],
      verdict: "“I could legitimately give it a 0 out of 10.”",
    },
    extra: {
      speaker: "A bottle of ketchup",
      lines: [
        "“It really would have been far better with…you know what I’m gonna saaaayyyah.”",
        "“KETCHUP.” Lord Gravy kneels. It’s the closest he’s been to God since the christening.",
      ],
    },
  },
  "london-business-school": {
    name: "London Business School",
    people: [
      {
        speaker: "Somebody studying the price",
        lines: [
          "“keep your prices low and your quality lower. Well, it works for McDonald’s.”",
          "They’ve put it on a slide. It’s got an arrow on it. Lord Gravy nods at the arrow, like a student.",
        ],
      },
      {
        speaker: "Somebody chewing",
        lines: [
          "“the larger ones were crunchier than your average apple”",
          "It’s a carrot. They started it on Tuesday.",
        ],
      },
    ],
    wall: {
      speaker: "A sign on the door",
      lines: [
        "“You cannot get access to the canteen unless you are a student or teacher.”",
        "He pulls his hood up over his crown. It’s made his head look like a tent.",
      ],
    },
    roast: {
      plate: [
        "“at the top, hidden away, is a portion of salad. Yes, salad. On a roast dinner.” He looks underneath it for an apology.",
        "“truly some of the worst roast potatoes I have had in a long time. Cold, hard in the middle, rather greasy” He once lodged with a man like that.",
        "The Yorkshire: “the saltiest accompaniment to any roast dinner I have ever attempted.” “It was even served upside down.” Upside down, it holds no gravy. It holds a grudge.",
        "The gravy: “Basically water, with a few drops of oil and something to make it brown.” He takes his crown off, for a moment’s silence. He puts it back on. He’s undercover.",
      ],
      verdict: "“I have not had too many worse roast dinners in my life, and boy I have had quite a few roast dinners in my time.”",
    },
    extra: {
      speaker: "The menu",
      lines: [
        "“The choice was salad, make your own pizza, lasagna or a roast dinner – presciently advertised as a Sunday Rollover.”",
        "He’s done a Sunday rollover before. He was asleep, and it was off a sofa.",
      ],
    },
  },
  "lbs-gym": {
    name: "The gym",
    people: [
      {
        speaker: "A student doing squats",
        lines: ["They go down. They come up. They go down again. Lord Gravy asks if they’ve lost something."],
      },
      {
        speaker: "A student with a protein shake",
        lines: ["It’s brown, it’s thick and it’s got lumps in. He asks what it goes with. It doesn’t go with ANYTHING. They just DRINK it. He’s found his people."],
      },
    ],
    extra: {
      speaker: "A treadmill",
      lines: ["He walks for ten minutes and he’s still here. He’s had buses like this.", "He presses “Incline”. He declines."],
    },
  },
  "lbs-shop": {
    name: "The shop",
    people: [
      {
        speaker: "A student buying nine energy drinks",
        lines: ["They’ve got an essay due on Monday. It’s about sleep."],
      },
      {
        speaker: "A student with a loyalty card",
        lines: ["One more stamp and they get a free pencil. They’ve spent four hundred pounds. They’re top of the class in finance."],
      },
    ],
    wall: {
      speaker: "A noticeboard",
      lines: ["There’s a room to let. No smoking, no pets, no gravy. He’s being targeted."],
    },
    extra: {
      speaker: "A tub of gravy granules",
      lines: ["It isn’t on the list. It’s looking at him."],
    },
  },
  baring: {
    name: "The Baring",
    people: [
      {
        speaker: "Somebody living out of a suitcase",
        lines: [
          "“Being evicted is stressful. Buying a flat is stressful.”",
          "They ask what Lord Gravy’s place is like. It’s a cape. It’s got two pockets and no onward chain.",
        ],
      },
      {
        speaker: "Somebody who got the good potato",
        lines: [
          "“it was roast potato of the year. So I’m told.”",
          "They describe it slowly. Lord Gravy asks them to do the crunch again. They’ve had to move tables.",
        ],
      },
    ],
    wall: {
      speaker: "Nothing at all",
      lines: [
        "“a very clean, fresh and minimal feel”",
        "It’s just a wall. Lord Gravy admires it for a while, with one hand on it. There’s now a handprint. It’s gravy. It’s been valued at four grand.",
      ],
    },
    roast: {
      plate: [
        "“It looks a bit underwhelming, doesn’t it? A bit like turning up for a date with me.” The plate says it’s been told a lot about him.",
        "“inside was mesmerisingly fluffy.” That’s the Yorkshire pudding. It’s burnt on top and soft in the middle. He’s never felt so understood.",
        "“You could say it was sexual.” That’s the beef. He’s asked for a screen.",
        "“to justify licking it from my knife” That’s the gravy. He’s not even looking for a justification.",
      ],
      verdict: "“I don’t know when I’ll be back, but I will be back.”",
    },
    extra: {
      speaker: "A moving box",
      lines: [
        "“Do I really need 1,800 CDs?”",
        "Lord Gravy looks through them. One’s called “Now That’s What I Call Gravy 7”. He asks if they’ve got 1 to 6.",
      ],
    },
  },
  "tamil-crown": {
    name: "The Tamil Crown",
    people: [
      {
        speaker: "Somebody with a list",
        lines: [
          "“tourists who’ve no doubt read about The Tamil Crown on one of those lists.”",
          "They’ve got twelve places to do by four o’clock. They eat one floret, tick it off, and leave at a run.",
        ],
      },
      {
        speaker: "Somebody on day two of a hangover",
        lines: [
          "“How the hell did I end up at a trance party in Tiger Tiger full of 40 year-olds on Saturday?”",
          "Lord Gravy remembers. He was on the podium. He WAS the podium.",
        ],
      },
    ],
    wall: {
      speaker: "A photo of the roast",
      lines: [
        "“Is it actually a roast dinner?” Everybody in here’s too busy eating it to answer.",
        "Somebody’s put the photo online. It’s had four thousand comments. None of them have been here.",
      ],
    },
    roast: {
      plate: [
        "“I’ve never seen the point in prawn crackers. Until I went to The Tamil Crown” He’s got one on each finger. He’s a changed man, with very loud hands.",
        "“Then something crazy happened. Lord Gravy ate a pea.” It was “ensconced in a slightly spicy potato masala mix, so unable to mis-pea-have.” He’s asked for a priest.",
        "“These were stunning” That’s the fried cauliflower. He’s never said that about a vegetable. His mum’s going to want to meet it.",
        "“curry sauce that we are pretending is gravy.” He looks deep into it. He can pretend. He’s pretended for less.",
      ],
      verdict: "“just keep an open mind, my friends.”",
    },
    extra: {
      speaker: "A ballot box",
      lines: [
        "“Restaurants To Serve A Minimum Of 4 Roast Potatoes” That’s the whole manifesto. It’s got his vote, and he isn’t even registered.",
        "Lord Gravy’s put his paper in. It’s a napkin. It just says “MORE”.",
      ],
    },
  },
  "drake-and-morgan": {
    name: "Drake & Morgan",
    people: [
      {
        speaker: "Somebody having a life crisis",
        lines: [
          "“Like, dozens of other tables we could have been on”",
          "Lord Gravy’s been put so close that he’s in the photos. He’s on the husband’s side.",
        ],
      },
      {
        speaker: "Somebody who only wants a cocktail",
        lines: [
          "“Drake & Morgan is a nice place for a cocktail, and good for large groups.”",
          "Lord Gravy says he’s a large group. They look him up and down, and let him have it.",
        ],
      },
    ],
    wall: {
      speaker: "A very long tapestry",
      lines: [
        "It’s the Battle of Hastings, but with roast dinners. King Harold’s got a parsnip in his eye.",
        "“Though perhaps you might think it more a Doomsday Book than a tapestry.”",
      ],
    },
    roast: {
      plate: [
        "“The juicyness of a tea towel” That’s the chicken. Lord Gravy dries his hands on it.",
        "“But too fucking salty.” That’s the kale. There’s a gritting lorry outside, asking for the recipe.",
        "“8 of them, for some reason” That’s the potatoes. He never thought he’d count to eight and feel nothing.",
        "“Why not put a bit more salt on a salty roast dinner, huh?” And that’s the gravy. A deer has come in to lick the plate.",
      ],
      verdict: "“I love beer. I love roast dinners. There are reasons why I’ve never been to Drake & Morgan before.”",
    },
    extra: {
      speaker: "A blanket",
      lines: [
        "“they give you blankets. In summer.”",
        "Lord Gravy gets right underneath it with a bread roll. “Occupied,” he says.",
      ],
    },
  },
  "bar-and-block": {
    name: "Bar & Block",
    people: [
      {
        speaker: "Somebody under the air conditioning",
        lines: [
          "“my soul was filled with a church-like sense of deluded love.”",
          "They’ve proposed to it. It blew hot, then it blew cold.",
        ],
      },
      {
        speaker: "Somebody with nobody’s carrots",
        lines: [
          "“allergic to carrots – of all the things.”",
          "Lord Gravy offers to eat them, as a doctor. He isn’t a doctor. He’s already eaten them.",
        ],
      },
    ],
    wall: {
      speaker: "A review from the future",
      lines: [
        "It’s dated 2025. “this rail replacement bus of a roast dinner turned up”",
        "“the pigs in blankets were actually excellent.” So there’s that.",
        "Lord Gravy asks for his roast now, please. NOW now.",
      ],
    },
    roast: {
      plate: [
        "“they gave us the world’s smallest plates.” Lord Gravy puts it in his eye, like a monocle.",
        "“Really soft and spongey – and very large too” That’s the Yorkshire pudding. He asks if it’s seeing anybody.",
        "“Around 5 slices each of exceptionally tender sirloin” He counts them again, for the pleasure of it.",
        "“The gravy…existed.” So does he. Some days that’s plenty.",
      ],
      verdict: "“My second-best roast dinner in London so far.”",
    },
    extra: {
      speaker: "A pot of peas",
      lines: [
        "“Word of warning – the dinner comes with peas.”",
        "They’ve been shut in a pot, to think about what they’ve done. Lord Gravy reads them their rights. One of them’s smirking.",
      ],
    },
  },
  "bar-and-block-2025": {
    name: "Bar & Block, again",
    people: [
      {
        speaker: "The only other customer",
        lines: [
          "“It was quiet inside, with just one other table occupied”",
          "They wave. Lord Gravy waves. Now they’ve got to do Christmas together.",
        ],
      },
      {
        speaker: "Somebody who came back for the air conditioning",
        lines: [
          "“they had excellent air conditioning on a really hot day”",
          "It’s off. They’ve brought it flowers. “It said it would wait for me,” they whisper.",
        ],
      },
    ],
    wall: {
      speaker: "A painting of two cows",
      lines: [
        "“Would you like to see a cow sniffing the arse of another cow?”",
        "Lord Gravy would, as it happens. He steps back, to take in the brushwork.",
        "“Yeah, that’s kind of how I feel about this roast dinner”",
      ],
    },
    roast: {
      plate: [
        "“If you told me that I’d been served some Linda McCartney chicken substitute trash, I would believe you.” That’s the chicken. Allegedly.",
        "“soft yet had absolutely zero flavour.” That’s the carrots, but it’s also what Anita calls him.",
        "“The cabbage was as miserable as it looks” He gives it a little pat. It squelches.",
        "“The two pigs in blankets were even quite excellent” He moves them to the far side of the plate, so they don’t catch anything.",
      ],
      verdict: "“It really was that bad.”",
    },
    extra: {
      speaker: "A wet knife",
      lines: [
        "“I’d dry the knife, again, and then a minute or so later my right hand would become damp again.”",
        "Lord Gravy dries it on his cape. It’s wet. He dries it on his beard. It’s wet. He looks up. It’s dark outside.",
      ],
    },
  },
};

/** Where he can go for cash, which depends on how far he's wandered. */
const whereToEarn = (id: string, canDoEscalator: boolean, canDoAnnouncer: boolean) => {
  const area = PUBS.find((pub) => pub.id === id || pub.revisit?.id === id)?.area;
  if (!area) return "He needs cash. The Enterprise, up the High Street on the right, pays him to collect glasses.";
  if (area === "baker-street") return "He needs cash. He’s spent his expenses, like an MP. The Enterprise, up in Camden, pays him to collect glasses.";
  if (area === "kentish-town") return "He needs cash. There’s no work here, only ambition. The Enterprise, down in Camden, pays him to collect glasses.";
  if (area === "harrow") return "He needs cash. There’s no work out here, and nobody’s heard of The Enterprise. It’s in Camden. The man on the barrier says he can go home for nothing, if he goes home.";
  if (area === "kings-cross" && canDoAnnouncer) return "He needs cash. There’s a microphone on the Euston Road, outside King’s Cross station, and nobody’s minding it.";
  if (!canDoEscalator) return "He needs cash. The Tube has had enough of him for one week. There’s The Enterprise, back up in Camden, collecting glasses. Or there’s always showbiz, in Soho.";
  if (area === "kings-cross") return "He needs cash. The Tube station will pay anybody to shout at tourists. It’s over the Euston Road, round the back.";
  if (area === "notting-hill") return "He needs cash. There’s no work here, only lamps. Oxford Circus will pay anybody to shout at tourists. Or there’s always showbiz, in Soho.";
  return "He needs cash. Oxford Circus will pay anybody to shout at tourists. Or there’s always showbiz.";
};

export const roastOffer = (id: string, price: number, purse: number, canDoEscalator: boolean, canDoAnnouncer = false): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines:
    purse >= price
      ? [`A roast is ${money(price)}. Lord Gravy has ${money(purse)} and no self-control.`]
      : [`A roast is ${money(price)}. Lord Gravy has ${money(purse)}. He sniffs somebody else’s until it gets awkward.`, whereToEarn(id, canDoEscalator, canDoAnnouncer)],
});

/** York & Albany, once he has had its roast. It has closed in real life, and really did have squatters. */
export const HAUNTED: Conversation = {
  speaker: "The ghost of a baked potato",
  lines: [
    "It’s boarded up. It was open a minute ago. There’s a cold wind, and a smell of butter.",
    "“OoooOOOoooh,” says the potato. “They said I was ROASTED. And now there’s squatters. They’re lovely, actually. The window’s open.”",
  ],
};

/** The other closed pubs, once he has had their roasts. Nobody can get in, but the ghost wants a hand. */
export const HAUNTINGS: Partial<Record<string, { haunted: Conversation; help: string; atRest: Conversation }>> = {
  "cafe-kitty": {
    haunted: {
      speaker: "The ghost of a very small piano",
      lines: [
        "It’s boarded up. Upstairs, in the dark, a piano is playing itself. Badly.",
        "“PLINK,” says the piano. “I’m doomed to play Chopsticks until somebody closes my lid. It’s been stuck since a boy called Hugo put a fish finger in it.”",
      ],
    },
    help: "Close the lid",
    atRest: {
      speaker: "The ghost of a very small piano",
      lines: [
        "Lord Gravy reaches through the planks and eats the fish finger. The lid comes down on his thumb.",
        "“Free,” sighs the piano. “At last I can rest.” Then, very quietly: “Plink.”",
        "It’s going to be at it again by teatime.",
      ],
    },
  },
  "bar-and-block": {
    haunted: {
      speaker: "The ghost of some air conditioning",
      lines: [
        "It’s boarded up. There’s a terrible, icy wind. For once, it’s meant to be there.",
        "“WhoooOOOooosh,” it says. “I’m doomed to stay on sixteen degrees until somebody finds my remote. I can’t feel my vents.”",
      ],
    },
    help: "Find the remote",
    atRest: {
      speaker: "The ghost of some air conditioning",
      lines: [
        "It’s down the back of Lord Gravy’s tights. So is a pork chop. He’s been looking for that.",
        "“Twenty-one degrees,” it sighs. “At last I can rest.” Then it drips on him.",
      ],
    },
  },
  oxford: {
    haunted: {
      speaker: "The ghost of some gravy",
      lines: [
        "It’s boarded up. Something’s coming out through the letterbox. You can see straight through it. You always could.",
        "“WoooOOOooo,” it says. “I’m doomed to walk the earth until somebody thickens me. Well. Not walk. Run.”",
        "There’s a note on the planks. “BACK IN 2024, WITH FEATHERS.”",
      ],
    },
    help: "Thicken it",
    atRest: {
      speaker: "The ghost of some gravy",
      lines: [
        "Lord Gravy tips in whatever’s in his pockets. It’s mostly flour. “Ooh,” says the gravy. “I’ve got LEGS.”",
        "“I can lie down now,” it sighs. It couldn’t before. It just went everywhere.",
      ],
    },
  },
};

export const squatDeal = (granules: number, pay: number): Conversation => ({
  speaker: "A squatter with a kettle",
  lines:
    granules > 0
      ? [
          "“We’ve got forty lentil bakes and not one drop of gravy. Morale is on the FLOOR.”",
          `She looks at his pockets. “Is that granules? ${money(pay)} for the lot. No officers in here. She’s not on the rota.”`,
        ]
      : ["“You’ve got no granules on you. This is a house meeting, then. Item one: whose is that cheese?”", "Lord Gravy backs away. Come back with a tin."],
});

export const BOOK_HAS_HIM =
  "And at the bottom, in gravy: LORD GRAVY WOZ ERE. It’s still wet. Somebody has dipped a chip in it.";
export const BOOK_SIGNED = ["Signed, in best beef.", "It’s run onto Lord Slough.", "The finest name in the book."];
export const BLACKBOARD_FACTS = [
  "LORD GRAVY IS VERY TALL. It’s on a blackboard, so that’s that.",
  "PEAS ARE ILLEGAL. Someone has already rung the police.",
  "FREE GRAVY FOR ANYONE IN A CROWN. Nobody falls for it.",
  "WEDGES ARE NOT POTATOES. A man starts to clap, slowly.",
  "TODAY’S SPECIAL: ME. He underlines it twice.",
];
export const CHIP_NICKED = ["Got one! Still hot!", "He eats it facing the wall.", "Nobody saw. The fish saw."];
export const CHIPS_GUARDED = "They’ve put an arm round the plate. Try again another Sunday.";
export const DECKS_ON = ["It’s 2003 again! Everybody UP!", "BANGER! Lord Gravy does the ladle!", "Now THAT’S what he calls gravy!"];
export const EXTRA_GRAVY_DRUNK = ["He drinks it straight from the jug.", "£2.50! It was worth £3!", "Gone in one gulp. No regrets."];

/** For anyone who knows what a real one tastes like. */
export const KNOCK_OFF_WRAP =
  "Lord Gravy has had the real thing now. He holds this one up to the light, says “forgery” and hands it back. Then he wants it anyway.";

export const diaryLabel = (tables: number, isToday: boolean) => (isToday ? "Diary: table TODAY!" : `Diary ${tables}`);
export const diaryLine = (sundays: number) => {
  if (sundays === 0) return "TODAY! He’s had his hair wet specially.";
  return sundays === 1 ? "Next Sunday. He’s started stretching." : `${sundays} Sundays to go.`;
};
export const tableReminder = (id: string) => `It’s TODAY! ${PUB_WORDS[id].name}! He’s got a TABLE!`;
/** Before he eats somewhere else on the day. */
export const willMissTable = (id: string, fee: number) =>
  `Hang on. He has a table at ${PUB_WORDS[id].name} TODAY. If he eats here instead, that’s ${money(fee)} for not turning up.`;
export const noShow = (id: string, fee: number, paid: number): Conversation => ({
  speaker: "A text message",
  lines: [
    `Lord Gravy had a table at ${PUB_WORDS[id].name}, and he didn’t turn up. It sat there all afternoon with a little candle on it.`,
    paid >= fee
      ? `That’s ${money(fee)}, please. It’s already gone. He says he was held up by peas.`
      : `That’s ${money(fee)}, please. He’s only got ${money(paid)}, so they’ve taken that, and they’re keeping his photo by the till.`,
  ],
});
/** What The Devonshire's booking page says. */
export const BOOKING_SITE = {
  closed: "Bookings will open on Thursday at 10.30am.",
  loading: "Loading…",
  open: "Tables! Pick one! QUICK!",
  submitting: "Putting in his details. First name: Lord. Surname: Gravy. Allergies: peas…",
  tooLate: "“Sorry, there are no available tables for this time”",
  soldOut: "Fully booked. All of it. Gone.",
};
export const DEVONSHIRE_FULL: Conversation = {
  speaker: "The Devonshire",
  lines: [
    "“I clocked that they released their tables every week at 10:30am on a Thursday.”",
    "They’re for three Sundays’ time, and they’ve all gone in a quarter of an hour. He’d need to be up on Thursday, with his phone in his hand and his trousers optional.",
  ],
};
export const ALARM_SET: Conversation = {
  speaker: "The Devonshire",
  lines: ["Lord Gravy’s alarm is set for Thursday. Today’s Sunday, so he can go and have a roast somewhere else. It’ll go off once he’s slept that off."],
};
/** Between one Sunday and the next. */
export const ALARM: Conversation = {
  speaker: "Thursday, 10:29am",
  lines: [
    "BZZZZT. BZZZZT. Lord Gravy wakes up in the bath with his phone stuck to his face.",
    "It’s THURSDAY! The Devonshire’s tables are about to go online! He has one bar of signal and very wet thumbs.",
  ],
};
export const DEVONSHIRE_MISSED: Conversation = {
  speaker: "No table",
  lines: ["All that, and nothing. Lord Gravy lies face down on the bathroom floor until Sunday.", "There’s another Thursday next week. There’s always another Thursday. Shall he set the alarm again?"],
};
export const devonshireBooked = (time: string, fee: number): Conversation => ({
  speaker: "HE’S GOT A TABLE",
  lines: [`${time}, in three Sundays’ time. Lord Gravy runs into the street with no trousers on and hugs a postbox.`, `He’s put it in his diary, in gravy. It’s ${money(fee)} if he doesn’t turn up, and he’ll never be able to look himself in the spoon again.`],
});
export const BLACKLOCK_FULL: Conversation = {
  speaker: "Blacklock",
  lines: ["There isn’t a table today. There’s one in six Sundays’ time, though, and nobody has to fight anybody for it."],
};
export const tableIn = (id: string, sundays: number, fee: number): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines: [
    `He has a table! It’s in ${sundays === 1 ? "one Sunday" : `${sundays} Sundays`}. He’s asked if he can wait at it. He can’t.`,
    `He’ll have to eat somewhere else till then. It’s in his diary, and it’s ${money(fee)} if he doesn’t turn up.`,
  ],
});
export const TABLE_READY = "A table for one, under “Gravy, Lord”. He booked it weeks ago, and he hasn’t slept since.";

export const ROAST_ON_ITS_WAY: Conversation = {
  speaker: "Paid for",
  lines: ["Lord Gravy’s roast is on the table by the door. He is walking towards it with purpose."],
};

export const ALREADY_ORDERED: Conversation = {
  speaker: "Steady on",
  lines: ["There is already a roast on the table by the door. One thing at a time."],
};

export const alreadyEaten = (id: string): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines: [
    "Lord Gravy has already had this roast, and he never has the same roast twice. It’s his only principle.",
    "There are other pubs. That’s the best thing about London.",
  ],
});

/** For anywhere that he really did go back to, before it's time to. */
export const comeBackIn = (id: string, year: number): Conversation => ({
  speaker: PUB_WORDS[id].name,
  lines: [
    "Lord Gravy has already had this roast, and he never has the same roast twice. It’s his only principle.",
    `But there’s a table in the book for ${year}, under GRAVY. It’s in his handwriting. He hasn’t written it yet.`,
  ],
});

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

export const MARROW_EATEN = ["It’s like biting a wet Tuesday. He’s had all of it.", "That wasn’t a marrow, that was a canoe.", "He’s eaten it raw. His bowels have called a general strike."];
export const CORNCOBYN_ELECTION: Conversation = {
  speaker: "Jeremy Corncobyn",
  lines: [
    "“OHHH, JEREMY CORNCOBYN!” It’s eleven teenagers, a brass band, and a man who thought it was the queue for the 38.",
    "“We’ll nationalise the gravy, comrade. One big boat. Everybody gets a go.” Lord Gravy’s never voted so hard in his life. He’s in a flowerbed.",
    "“And a free marrow for every home.” There’s a silence. That’s the sound of losing Kettering.",
  ],
};
export const CORNCOBYN_AGAIN: Conversation = {
  speaker: "Jeremy Corncobyn",
  lines: ["“You’ve had yours, comrade. There are people in Hampstead with no marrow at all.” He thinks about it. “Good.”"],
};
/** Everybody in the pub loves it. It's only the internet that's upset. The review asks as well, and doesn't really say. */
export const ROAST_VOTE: Conversation = {
  speaker: "The internet",
  lines: [
    "Everybody in the pub’s licking their plate. Lord Gravy puts a photo online. His phone starts to smoke.",
    "“WHERE’S THE YORKSHIRE PUDDING???” That’s Keith, in Kettering. He’s typed it with his fists. IS IT A ROAST DINNER?",
  ],
};
export const roastVoted = (isRoast: boolean): Conversation => ({
  speaker: isRoast ? "It’s a roast dinner" : "It’s not a roast dinner",
  lines: isRoast
    ? [
        "The whole pub cheers. Keith’s started a petition. He’s been sick in a flat cap.",
        "“MY NAN WOULD BE SPINNING.” His nan’s at the next table. She’s on her second roti, and she’s blocked him.",
      ]
    : [
        "Nobody in the pub minds. They’re all having seconds. The internet’s furious that he ate it anyway.",
        "“Then what IS it?” says Keith. “Lovely,” says Lord Gravy, and asks for another one. Keith’s thrown his laptop in a pond.",
      ],
});
export const roastRuling = (isRoast: boolean) => (isRoast ? "Ruling: a roast dinner" : "Ruling: not a roast dinner");

/** The mood in the pub, from quietest to rowdiest. */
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

export const jobOffer = (shiftsWorked: number, payPerGlass: number): Conversation => ({
  speaker: "A shift at The Enterprise",
  lines: [
    ...(shiftsWorked === 0
      ? [
          "“I have been advised that they no longer do roast dinners.” Devastating. But the empties won’t collect themselves.",
          "Walk past a table to grab its glasses, then take them to the bar. Bump into anyone and you drop the lot.",
        ]
      : []),
    `${MOODS[Math.min(shiftsWorked, MOODS.length - 1)]} The pay is ${money(payPerGlass)} a glass.`,
  ],
  reviewSlug: "enterprise-public-house-camden",
});

export const jobDone = (earned: number, wasGood: boolean): Conversation => {
  const pay = earned > 0 ? `Lord Gravy earned ${money(earned)}.` : "Lord Gravy earned nothing whatsoever.";
  const next = wasGood
    ? "Word gets round. The next shift will be rowdier."
    : "Mostly, he wore the drinks. A few people have gone home to change, so the next shift will be quieter.";
  return { speaker: "Time, please", lines: [`${pay} ${next}`] };
};

/** After dinner at The Islington Town House. All of it's in the review, apart from being thrown out. */
export const HOW_WAS_IT: Conversation = {
  speaker: "How was it?",
  lines: ["Somebody’s asked how his dinner was. His teeth are black, and he can’t put his fork down. It won’t come off."],
};
export const SAY_FINE = "“Fine, thanks.”";
export const TELL_TRUTH = "“It tasted like a ROAD.”";
export const saidFine = (price: number): Conversation => ({
  speaker: "“Fine, thanks.”",
  lines: [`He’s paid ${money(price)} to eat a pothole, and he’s said thank you. You can’t teach that. You’ve got to be born here.`],
});
export const TOLD_TRUTH: Conversation = {
  speaker: "The truth",
  lines: [
    "“instead of saying fine like a normal British gentleman would, I actually told him how bad it was.” They’ll want his passport back.",
    "“Curiously, the music volume was shortly turned up and we barely saw him for another hour.” Lord Gravy’s danced to all of it.",
    "Then, finally: “offering 25% off.”",
  ],
};
export const takeOffer = (percent: number, back: number) => `Take ${percent}% (${money(back)})`;
export const HOLD_OUT = "Not good enough";
export const tookQuarter = (back: number): Conversation => ({
  speaker: "25% off",
  lines: [`${money(back)} back. He’s never been so insulted, or so pleased.`],
});
export const HALF_OFFER: Conversation = {
  speaker: "Not good enough",
  lines: ["“I requested instead to speak to the manager.” He’s gone up on tiptoe to say it.", "It’s worked. “offered 50% off.”"],
};
export const DEMAND_ALL = "I want ALL of it";
export const tookHalf = (back: number): Conversation => ({
  speaker: "50% off",
  lines: [`${money(back)} back! He does a lap of honour. One of his shoes stays where it is.`],
});
export const THROWN_OUT: Conversation = {
  speaker: "He wants ALL of it",
  lines: [
    "“ALL of it! And DAMAGES! And a new SHIRT!” He’s climbed on a chair. The chair’s stuck to him.",
    "He lands on the pavement, crown first. He’s got none of his money back. He’s got a chair.",
  ],
};

/** Outside, where they need something black and sticky. */
const BARRY = "Barry Cade, resurfacing";
export const ROAD_UNLAID: Conversation = {
  speaker: BARRY,
  lines: [
    "“Half a road, and we’ve run out of tar. There’s none ANYWHERE.”",
    "“It’s got to be black, it’s got to be sticky, and it’s got to smell like a house fire.” They all look at the pub. “No. That’d be MAD.”",
  ],
};
export const ROAD_WET: Conversation = {
  speaker: BARRY,
  lines: [
    "“Don’t ask where we got it.” Lord Gravy doesn’t need to ask. He can still taste it.",
    "“Best road I’ve ever laid. It’s got THYME in it.”",
    "“Gary only had to go over it once. He can’t get OFF.”",
  ],
};
export const ROAD_SET: Conversation = {
  speaker: BARRY,
  lines: [
    "“Set like a ROCK. The council tried to dig it up on Tuesday. They’ve lost the digger.”",
    "“Gary’s still up there. His wife throws him sandwiches.”",
  ],
};
/** From anybody who has seen his front. He only hears each one once. */
export const STAIN_MUTTERINGS = [
  "“Mummy, that man’s been RESURFACED.”",
  "“Don’t look. He’s had a DINNER.”",
  "“I had that on my drive. Forty quid a metre.”",
  "“Try white vinegar.” “Try a DRILL.”",
  "“Is that gravy?” “It smells like the M25.”",
];

/** One man digging. See roadworks.ts. */
export const HOLE_OFFER: Conversation = {
  speaker: "A hole",
  lines: [
    "One man’s digging. Nine are watching him. They’ve all got their hands on their hips.",
    "“We’re a watcher short,” says the foreman. “Two quid a minute. Hands on hips, suck your teeth, and DON’T touch anything.”",
  ],
};
export const HOLE_REST: Conversation = {
  speaker: "A hole",
  lines: ["“You’ve done your watching for this week. Any more and we’d have to give you a PENSION.”"],
};
export const WATCHING = [
  "He puts his hands on his hips. He’s a natural.",
  "He sucks his teeth. Somebody nods. It’s the best he’s felt in years.",
  "The man digging has found a pipe. Everybody says “that’ll be the old pipe”.",
  "Tea arrives. There are ten cups. None of them’s for the man digging.",
  "Somebody says “they don’t make holes like that any more”. They’re making it now.",
];
/** The right answer never means anything. */
export const HOLE_QUESTIONS: { asked: string; right: string; wrong: [string, string] }[] = [
  { asked: "“You. In the cape. How long’s this going to take?”", right: "“Ooh. How long’s a piece of string?”", wrong: ["“About twenty minutes.”", "“What’s a hole?”"] },
  { asked: "“What do you reckon that is down there?”", right: "“Well, it’s not SUPPOSED to be there.”", wrong: ["“It’s a parsnip.”", "“I’ll climb in and look!”"] },
  { asked: "“What’s this going to cost?”", right: "(Suck teeth. Shake head. Say nothing.)", wrong: ["“Four pounds?”", "“I’ve got a coupon!”"] },
  { asked: "“Who put THAT in?”", right: "“Cowboys.”", wrong: ["“Me, I think.”", "“It was like that. I mean, sorry.”"] },
  { asked: "“Is it safe?”", right: "“Is ANYTHING safe, though?”", wrong: ["“No.”", "“I’ve been standing on the wire. It TICKLES.”"] },
];
export const HOLE_ANSWERED = [
  "Nine men go “mmmm”. He’s one of them now.",
  "“That’s what I said,” says somebody who said nothing.",
];
export const HOLE_RUMBLED: Conversation = {
  speaker: "The foreman",
  lines: [
    "Silence. The man digging has STOPPED DIGGING. That’s never happened before.",
    "“You’re not a proper watcher at ALL, are you?” They dock him the lot, and he has to give back his tea.",
  ],
};
export const leftTheHole = (earned: number): Conversation => ({
  speaker: "The foreman",
  lines: [`“Off already? Here’s your £${earned}.” Lord Gravy limps away. He’s pulled something, standing still.`],
});
export const holeFinished = (earned: number): Conversation => ({
  speaker: "The foreman",
  lines: [
    "“That’s knocking-off time, lads.” The hole’s done. Now they fill it in, and dig it again on Monday.",
    `£${earned}, for standing up. Lord Gravy tells the man digging that he’s let himself down.`,
  ],
});

/** The sale on Tottenham Court Road. */
export const SOFA_OFFER: Conversation = {
  speaker: "A sofa",
  lines: ["A sofa, out on the pavement. “SALE ENDS MONDAY.” The sign’s from 1987. So’s the salesman."],
};
export const sofaSat = (hasRested: boolean): Conversation => ({
  speaker: "The salesman",
  lines: hasRested
    ? [
        "Lord Gravy sinks in up to his crown. He hasn’t been held like this since the christening.",
        "“Four years interest free, sir, and it’s stain resistant.” He gets up. They both look at the sofa. “...It WAS stain resistant.”",
      ]
    : [
        "He sits. He bounces. He asks if it comes in gravy.",
        "“It does NOW, sir. Off. OFF the sofa.”",
      ],
});

export const SIGNS: Record<string, Conversation> = {
  "to-kentish-town": {
    speaker: "Which way to Kentish Town",
    lines: [
      "Kentish Town: straight on. Kent: a very long way behind you, and you’d need a pasty.",
      "Somebody’s drawn a skull on it, in washable pen. They’ve signed it, and left a number in case anybody minds.",
    ],
  },
  "welcome-to-kentish-town": {
    speaker: "Welcome to Kentish Town",
    lines: [
      "“It kind of looks like it should be next to Shoreditch, but just doesn’t have any edge to it at all”",
      "Lord Gravy looks round for the edge. He finds one. It’s a kerb. He’s fallen off it.",
    ],
  },
  "welcome-to-harrow": {
    speaker: "Welcome to Harrow on the Hill",
    lines: [
      "“you are suddenly teleported out of London and into a quaint Berkshire village.”",
      "Twinned with nowhere. Nowhere was good enough. Please wipe your feet, and then your train.",
    ],
  },
  "harrow-town": {
    speaker: "Harrow town centre",
    lines: [
      "“Harrow is a nice place to have a family.” Lord Gravy hasn’t got one. He’s got a ladle. He holds its hand.",
      "That way for the shops. This way for the hedges. Keep going up until somebody tells you that you’ve left London.",
    ],
  },
  "the-grove": {
    speaker: "The way up",
    lines: [
      "It’s a hill. It’s called Harrow on the Hill. They did warn him.",
      "Lord Gravy looks at his legs. His legs look at the station. He tells them there are two pubs. They’re off without him.",
    ],
  },
  "naan-the-wiser": {
    speaker: "Naan the Wiser",
    lines: [
      "“they tell me how good Harrow is for Asian (not just Indian) food.”",
      "They’re right. It’s got NINE gravies. Every one of them’s thicker than anything he’s had on a roast. He’s taken his crown off. He’s weeping.",
      "“Would you like a table?” “I’d like a BATH.”",
    ],
  },
  "harrow-semi": {
    speaker: "A very nice driveway",
    lines: [
      "Two cars, one hedge and a gnome. The hedge has been cut with a spirit level. The gnome’s got a parking permit.",
      "Lord Gravy leans on the hedge. Eleven curtains move. He’s on nine doorbells. By the time he’s stood up, he’s on the Facebook group.",
    ],
  },
  "harrow-school": {
    speaker: "Harrow School",
    lines: [
      "It’s been here since 1572, and so have some of the peas. Lord Gravy asks what the school dinners are like. They’re called “luncheon”. He has to be held back.",
      "He’d like to put his name down. He’s a grown man. They’re very polite about it. They let him have a go of the hat.",
    ],
  },
  "harrow-border": {
    speaker: "A man guarding the border",
    lines: [
      "“Passport.” Lord Gravy hands over his Roast Passport. The man goes through every page. “You’ve been to CAMDEN.” He puts on gloves.",
      "“Anything to declare?” “I love you,” says Lord Gravy. There’s a long pause. The man stamps it.",
      "“This isn’t London,” says the man. There’s a London bus behind him. He doesn’t turn round. He KNOWS it’s there.",
    ],
  },
  "chicken-bungalow": {
    speaker: "Chicken Bungalow",
    lines: [
      "It’s like the other one, but with no upstairs. Lord Gravy puts his whole face to the letterbox and breathes in until his ruff comes off.",
      "“You’ve got to buy something, mate.” He buys a chip. He asks if it comes with a receipt, and a cuddle.",
    ],
  },
  "harrow-church": {
    speaker: "The church",
    lines: [
      "It’s got a very pointy spire. A weathercock’s on the top. It’s pointing at the pub.",
      "Lord Gravy takes his crown off and says grace, to be on the safe side. The grace has got nine potatoes in it.",
    ],
  },
  "harrow-hill": {
    speaker: "The view from the churchyard",
    lines: [
      "You can see the station, the shops and nine sorts of hedge. Everybody up here’s got their back to it.",
      "Lord Gravy lies down and rolls to the bottom. He has to walk all the way back up. It’s his favourite thing he’s done this year. He’s got a sheep.",
    ],
  },
  boredum: {
    speaker: "The Boredum",
    lines: [
      "Tonight: The Reasonable Volumes. Support from Have You All Got Coats. Doors at seven, home by ten.",
      "There’s a mosh pit. You have to book. It’s got a table in it, and a little card with your name on.",
    ],
  },
  "city-farm": {
    speaker: "A city farm",
    lines: [
      "“PLEASE DO NOT FEED THE GOAT.” He can’t see a goat. There’s a sign that used to say something else, and it’s been eaten.",
      "Something behind the shed’s chewing. It stops. It’s seen the cape.",
    ],
  },
  "bt-tower": {
    speaker: "The BT Tower",
    lines: [
      "It was an official secret until 1993. It’s 177 metres tall. Nobody was to mention it.",
      "There used to be a restaurant at the top that went round and round. It shut in 1980.",
      "Lord Gravy’s only 37 years late. He asks if they’ve kept him a plate.",
    ],
  },
  "black-cats": {
    speaker: "Two enormous black cats",
    lines: [
      "They guarded the cigarette factory in the 1920s, got sent away, and came back. They don’t move. Their eyes do.",
      "He strokes one. It’s bronze, and it’s purring.",
      "He offers it some gravy. It looks at the gravy. It looks at him. It pushes the gravy off the edge.",
    ],
  },
  "to-kings-cross": {
    speaker: "Which way to King’s Cross",
    lines: [
      "King’s Cross: follow the canal. If you’re wet, you’ve followed it too closely.",
      "“BEWARE OF JOGGERS.” Somebody’s added “THEY WON’T BEWARE OF YOU”. Best keep to the side without the water.",
    ],
  },
  narrowboat: {
    speaker: "A man on a boat",
    lines: [
      "“I live on a boat, you know. Did I say? I live on a BOAT.”",
      "It’s called The Gravy Boat. Lord Gravy has gone pale. He asks what’s in the tank.",
      "“That’s sewage, mate.” Lord Gravy takes a moment, and asks what it’s served with.",
    ],
  },
  "kings-cross": {
    speaker: "Welcome to King’s Cross",
    lines: [
      "Once famous for vice. Now famous for a shop that only sells one candle.",
      "Four pubs, three hundred platforms, and a wizard with a gift shop. Lord Gravy can only see the pubs.",
      "Somebody’s written underneath: “ANNOUNCER WANTED. King’s Cross station, Euston Road side. Must be LOUD.”",
    ],
  },
  "granary-square": {
    speaker: "Granary Square",
    lines: [
      "Over a thousand fountains, coming up out of the ground without any warning. One of them’s just gone up his cape.",
      "He’s staying for another go.",
    ],
  },
  "canal-tunnel": {
    speaker: "The Islington Tunnel",
    lines: [
      "Half a mile long, and no towpath. They used to lie on the boat and push it through with their feet.",
      "Lord Gravy lies down to see if he could. He couldn’t get up again, and somebody’s given him 40p.",
    ],
  },
  islington: {
    speaker: "Welcome to Islington",
    lines: [
      "Twinned with Tuscany, for some of August.",
      "Upper Street’s straight on, with a hundred and forty restaurants and nowhere to buy a light bulb. Essex Road’s off to the right of it, at the top.",
      "Somebody’s written underneath: “Average house price: DON’T.” And under that: “FREE MARROWS. Essex Road, by the stripy stall. Ask for Jeremy.”",
    ],
  },
  "tunnel-top": {
    speaker: "The top of the tunnel",
    lines: [
      "The canal’s right underneath. If he puts his ear to the grass, he can hear a man on a boat, telling somebody that he lives on a boat.",
      "It comes out again past Essex Road. So will he, if he’s had the kale.",
    ],
  },
  "camden-passage": {
    speaker: "Camden Passage",
    lines: [
      "It isn’t in Camden, and he’s heard that one before.",
      "It’s antiques, mostly. A spoon’s ninety pounds. It’s got something on it, and that’s extra.",
    ],
  },
  mannequin: {
    speaker: "A mannequin",
    lines: [
      "She’s £125. “This I deemed to be a bargain. Alas, that would mean going two months without a roast dinner to be able to pay for it”",
      "Lord Gravy offers a fiver and half a parsnip. She doesn’t say no.",
      "She doesn’t say anything. It’s going better than most of his dates.",
    ],
  },
  "tar-gang": ROAD_UNLAID,
  corncobyn: {
    speaker: "Jeremy Corncobyn",
    lines: [
      "“Can’t stop, comrade. I’ve got a rally at two, a rally at three, and some jam on.”",
      "Lord Gravy offers him some gravy. “Is there meat in it?” There’s nothing BUT meat in it. He’s started a vigil.",
      "“Have a marrow. I’ve got four hundred. They’ve asked me to stop, and they’ve asked me to step down, and I’ve grown another one.”",
    ],
  },
  "to-hackney": {
    speaker: "Which way to Hackney",
    lines: [
      "Hackney: straight on, when it’s ready. They’re still sanding it, to make it look unfinished.",
      "There’s an arrow, but it’s pointing at a coffee machine.",
    ],
  },
  platform: {
    speaker: "Platform 9¾",
    lines: [
      "He takes a run up. He believes. He really, truly believes.",
      "BONK.",
      "“That’s just the wall, sir. The gift shop’s round there.” It’s £45 for a scarf. He’s dribbling a bit.",
    ],
  },
  "to-baker-street": {
    speaker: "Which way to Baker Street",
    lines: [
      "Baker Street: straight on through the park. If you’re being licked, you’ve gone too close to the giraffe.",
      "“No cycling. No barbecues. No capes.” That last one’s in fresh paint.",
    ],
  },
  zoo: {
    speaker: "London Zoo",
    lines: [
      "It costs more than a roast dinner to get in. Lord Gravy looks over the fence, like everybody else in the park.",
      "“PLEASE DON’T FEED THE ANIMALS.” Somebody’s added: “OR THE ONE IN THE CAPE.”",
    ],
  },
  giraffe: {
    speaker: "A giraffe",
    lines: [
      "Six feet of neck. Imagine gravy going down that. He has to hold on to the fence for a minute.",
      "It’s got a tongue like a wet sock, and it’s looking at his crown.",
    ],
  },
  penguins: {
    speaker: "Some penguins",
    lines: [
      "Nine of them, in dinner jackets, waiting for him to say something. It’s his cousin’s wedding all over again.",
      "They think he’s got fish. He shows them a gravy granule. One of them’s sick.",
    ],
  },
  lion: {
    speaker: "A lion",
    lines: [
      "He sleeps for twenty hours a day, and people bring him beef. Lord Gravy asks if they’re hiring.",
      "One eye opens. It looks at the ladle. It’s seen bigger. It shuts again.",
    ],
  },
  gorilla: {
    speaker: "A gorilla",
    lines: [
      "The gorilla looks at Lord Gravy. Lord Gravy looks at the gorilla. One of them’s eaten something off his own chest today, and it wasn’t the gorilla.",
      "He copies people, apparently. Lord Gravy gets a firmer grip on his ladle.",
    ],
  },
  "boating-lake": {
    speaker: "The boating lake",
    lines: [
      "A couple have been going round in a pedalo since their first date. They’ve got a mortgage now. They still can’t find the bank.",
      "“NO GRAVY WITHIN 50 METRES OF THE LAKE.” He’s about forty-nine metres too close. He’s never felt so alive.",
    ],
  },
  "boot-camp": {
    speaker: "A boot camp",
    lines: [
      "“DROP AND GIVE ME TWENTY!” “Twenty what?” “TWENTY!” He gives her twenty granules. It’s all he’s got.",
      "He does one star jump. Something falls out of his tights. It’s a parsnip. Nobody says anything.",
    ],
  },
  waxworks: {
    speaker: "Madame Two Spuds",
    lines: [
      "Famous people, made out of potato. The King Edward’s very lifelike. Tom Cruise is a new potato on a box.",
      "There’s one of Lord Gravy, by the bins. It’s gone green and it’s starting to sprout. He asks who told them.",
    ],
  },
  "london-business-school-sign": {
    speaker: "London Business School",
    lines: [
      "It’s got pillars, a flag, and a canteen. He can smell the canteen. It isn’t helping.",
      "“You cannot get access to the canteen unless you are a student or teacher.” He’s wearing a crown and a cape. He’d need a disguise. And a pen.",
    ],
  },
  "to-soho": {
    speaker: "Which way to Soho",
    lines: [
      "Soho: straight on, left at the bend, then right. Or get the Tube, and be there by Wednesday.",
      "Somebody has crossed out “20 minutes” and written “not in them shoes”.",
    ],
  },
  soho: {
    speaker: "Welcome to Soho",
    lines: [
      "Famous for its restaurants, theatres and late nights. It’s Sunday lunchtime, and some of it is even open.",
      "Lord Gravy can smell eight different gravies, and he’s started to shake.",
      "Notting Hill is west from here. Follow Oxford Street until you’ve lost the will to live, then turn left.",
    ],
  },
  "soho-square": {
    speaker: "Soho Square",
    lines: [
      "A patch of grass, a tiny crooked house, and four hundred people’s lunch.",
      "The house looks big enough for one man and one roast. Lord Gravy makes a note.",
    ],
  },
  "to-notting-hill": {
    speaker: "Which way to Notting Hill",
    lines: [
      "Notting Hill: along Oxford Street, through Marble Arch, down, then right beside Hyde Park.",
      "You’ll pass four shops selling American sweets. Nobody has ever been seen buying any. Don’t ask.",
    ],
  },
  "marble-arch": {
    speaker: "Marble Arch",
    lines: [
      "A huge marble gateway, on its own, not attached to anything. It’s London’s poshest door, and somebody has lost the house.",
      "Bayswater Road has had to bend a bit here, to fit. So has Lord Gravy.",
    ],
  },
  "hyde-park": {
    speaker: "Hyde Park",
    lines: [
      "350 acres of grass, one long pond, and a swan with a criminal record.",
      "PLEASE DO NOT FEED THE BIRDS. Underneath, somebody has scratched: “they know what they did”.",
    ],
  },
  "notting-hill": {
    speaker: "Welcome to Notting Hill",
    lines: [
      "Famous for its carnival, its market and one romantic film. The houses are the colour of indigestion medicine, and cost about as much as Wales.",
      "There are five pubs, and four hundred shades of pink. Lord Gravy licks a house, to see if it’s ham.",
    ],
  },
  portobello: {
    speaker: "Portobello Road",
    lines: [
      "Antiques, fruit, and somebody’s nan’s curtains. EVERYTHING MUST GO, except the prices, which are staying up there.",
      "Lord Gravy has been picked up and valued twice already. Both times it was four quid.",
    ],
  },
  "blue-door": {
    speaker: "A blue door",
    lines: [
      "A voice shouts through the letterbox: “It’s NOT the one from the film! It’s NEVER been the one from the film! I’m in my PANTS!”",
      "Lord Gravy says he’s just a lord, standing in front of a door, asking it for some gravy. The letterbox closes.",
    ],
  },
  "road-closed": {
    speaker: "Road closed",
    lines: [
      "No traffic on the High Street. All those years of being flattened, and NOW they close it.",
      "“This is a trial.” It’s Camden, so there’s already been a complaint, a petition and a drum circle.",
      "The buses go round the back now. All three of them, together.",
    ],
  },
  goths: {
    speaker: "Two goths",
    lines: [
      "“It’s the one day of the year we blend in. We hate it.”",
      "“Someone said ‘nice costume’. I’m a solicitor. These are my work clothes.”",
    ],
  },
  pumpkin: {
    speaker: "Camden’s Biggest Pumpkin",
    lines: [
      "First prize: a smaller pumpkin.",
      "Lord Gravy works out that it would need nine hours at 180 and a much bigger tray.",
    ],
  },
  bonfire: {
    speaker: "The bonfire",
    lines: [
      "There’s a potato in there, wrapped in foil. In foil! No fat, no crunch, no respect.",
      "“Stand well back,” says a man with no eyebrows.",
    ],
  },
  guy: {
    speaker: "Penny for the Guy",
    lines: [
      "A Guy made of old clothes and straw. The crown looks familiar. So does the smugness.",
      "It says “Penny for the Guy”, but somebody has crossed out “Penny” and written “£44 billion”.",
    ],
  },
  flowers: {
    speaker: "Mother’s Day flowers",
    lines: [
      "Carnations, £12 a bunch. Yesterday they were £4.",
      "Lord Gravy’s mother doesn’t want flowers. She wants to know when he’s getting a proper job.",
    ],
  },
  "egg-hunt": {
    speaker: "Camden Easter Egg Hunt",
    lines: [
      "Five chocolate eggs are hidden around Camden. For ages 3 to 8. Lord Gravy is 8 in potato years.",
      "Somebody has added in biro: “THERE ARE SIX. ONE OF THEM IS ANGRY.”",
    ],
  },
  tree: {
    speaker: "Camden’s Christmas tree",
    lines: [
      "There was no money for a star, so there’s a kebab on top.",
      "Everyone he passes is having turkey. Turkey! It’s just a chicken that’s given up.",
    ],
  },
  "chalk-farm": {
    speaker: "Chalk Farm station",
    lines: ["No chalk. No farm. No sodding trains."],
  },
  hill: {
    speaker: "The top of Primrose Hill",
    lines: [
      "You can see all of London from up here. Somewhere out there, somebody is microwaving a Yorkshire pudding.",
      "A man in a £900 coat asks Lord Gravy to move, because he’s in his sunset. It’s two in the afternoon.",
    ],
  },
  "parliament-hill": {
    speaker: "The top of Parliament Hill",
    lines: [
      "All of London again, but from further away, so it’s worth more. A kite has got stuck on Lord Gravy’s crown.",
      "“Is that a real king?” says a child. “No, darling,” says her mother. “It’s a man who reviews gravy.”",
    ],
  },
  "regents-park": {
    speaker: "Regent’s Park",
    lines: [
      "“No ball games. No barbecues. No gravy within 50 metres of the lake.” They know he’s coming.",
      "There’s a terrible roar. It’s either a lion at the zoo or a man who’s just seen the price of an ice cream.",
    ],
  },
  heath: {
    speaker: "Dartmouth Park",
    lines: [
      "“Please keep dogs on a lead, children on a lead, and opinions about house prices to yourself.”",
      "There’s a smell of roast beef on the wind. It’s either a pub or a barbecue that’s gone very well.",
    ],
  },
  "burrito-bench": {
    speaker: "A picnic bench",
    lines: ["“I sat down at the nearby picnic bench with my burrito and cup of gravy, and reflected that I could be in some form of heaven.”"],
  },
  "burrito-bin": {
    speaker: "A bin",
    lines: [
      "“I actually threw the rest of the gravy in the bin.”",
      "Lord Gravy takes off his crown. A minute’s silence. A pigeon joins in, then leaves with a chip.",
    ],
  },
  canal: {
    speaker: "Regent’s Canal",
    lines: [
      "“I would say I enjoyed the walk along the canal from King’s Cross but it was full of aggressive joggers.”",
    ],
  },
};

type SnackWords = {
  speaker: string;
  /** What he can see before he buys it. */
  lines: string[];
  /** Flashed up once he has eaten it. */
  eaten: string[];
};
export const SNACK_WORDS: Record<string, SnackWords> = {
  chips: {
    speaker: "Chips and gravy",
    lines: ["Chips. Gravy. Nobody has tried to improve it. Lord Gravy wipes away a tear."],
    eaten: ["Beige perfection.", "He drank the last of the gravy. Naturally."],
  },
  wrap: {
    speaker: "Yorkshire wraps",
    lines: ["A roast dinner rolled up in a Yorkshire pudding, for people who find plates intimidating."],
    eaten: ["Gravy up both sleeves. Worth it.", "It’s a roast you can run with."],
  },
  wine: {
    speaker: "Mulled wine",
    lines: ["It’s hot Ribena with a stick in it, and it costs a fiver. Merry Christmas."],
    eaten: ["He ate the stick.", "Festive. Mostly in the knees.", "He loves everyone. Except peas."],
  },
  falafel: {
    speaker: "Falafel, £2",
    lines: [
      "Two quid, in Camden. The sign says “freshish”.",
      "A pigeon looks at the falafel, looks at Lord Gravy, and slowly shakes its head.",
    ],
    eaten: ["Oh no.", "The pigeon tried to tell him.", "Something has gone very wrong downstairs."],
  },
};

export const snackOffer = (id: string, price: number, purse: number, isFull: boolean): Conversation => {
  const { speaker, lines } = SNACK_WORDS[id];
  if (isFull) return { speaker, lines: [...lines, "He couldn’t manage it. He’s full, and he hates it."] };
  if (purse < price) {
    return { speaker, lines: [...lines, `It’s ${money(price)}. He has ${money(purse)}. He sniffs it for free.`] };
  }
  return { speaker, lines };
};

export const BENCH_OFFER: Conversation = {
  speaker: "A bench by the canal",
  lines: ["It has its back to the water, and a fine view of some bins. He could shut his eyes. Just for a minute."],
};
export const wokenUp = (thrown: number): Conversation => ({
  speaker: "Some time later",
  lines: [
    "Nobody woke him. Somebody has drawn a moustache on his moustache.",
    thrown > 0
      ? `People have thrown ${money(thrown)} at him. He has never been so insulted, or so grateful.`
      : "There’s a duck on his chest. It has clearly been there for hours, and it has clearly been happy.",
  ],
});

type TattooWords = {
  lines: string[];
  /** What it turned out like. */
  done: string;
};
export const TATTOO_WORDS: Record<string, TattooWords> = {
  chicken: {
    lines: ["In the window: a chicken. Majestic. Roastable. Lord Gravy has never felt so seen."],
    done: "It’s a pigeon. He asked for a chicken and it is very clearly a pigeon. It’s permanent.",
  },
  "gravy-boat": {
    lines: ["In the window: a gravy boat, in full sail. Lord Gravy has to sit down for a moment."],
    done: "It looks like a slipper. A brown slipper. He has told everyone it’s a gravy boat, and nobody has argued, because of the crying.",
  },
};
const TATTOO_SHOP = "Regrettable Ink";

export const tattooOffer = (id: string, price: number, purse: number): Conversation => ({
  speaker: TATTOO_SHOP,
  lines: [
    ...TATTOO_WORDS[id].lines,
    purse >= price
      ? `${money(price)}. No refunds. The sign says “no refunds” four times.`
      : `${money(price)}. He has ${money(purse)}. They don’t do half a one. He asked.`,
  ],
});
export const tattooDone = (id: string): Conversation => ({ speaker: TATTOO_SHOP, lines: [TATTOO_WORDS[id].done] });
export const NO_ARMS_LEFT: Conversation = {
  speaker: TATTOO_SHOP,
  lines: ["He has run out of arms. The other options were discussed, and everybody agreed to stop."],
};

export const caneLady = (isWearingBeanie: boolean): Conversation => ({
  speaker: "A woman with a white cane",
  lines: [
    "“You’re Lord Gravy. Don’t look so shocked. I could smell you from Bond Street.”",
    "“And don’t grab my arm. EVERYBODY grabs my arm. Last week a man helped me over a road I’d only just crossed.”",
    isWearingBeanie
      ? "“Take that hat off, by the way.” How did she know? “I heard you BUY it. They heard you buy it in Croydon.”"
      : "“The Tube’s eighteen steps to my left, past the man with the terrible hats. I’m blind, love. You’re just lost.”",
  ],
});

const DANCER = "A flamenco dancer";
/** Rafael is her brother, so he always knows where Inés is. `where` is null while she's keeping away. */
export const dancerWords = (id: DancerId, { met, where }: { met: number; where: string | null }): Conversation => {
  if (id === "flamenco-soho") {
    return {
      speaker: DANCER,
      lines: [
        "Stamp. Clack. Stamp. Lord Gravy’s knees go. This is IT. “Señorita,” he says. “¿Dónde está la gravy?”",
        "“You what, love? I’m Sharon. I’m from Basildon. It’s for my hips.”",
        "He asks if she’s ever BEEN to Spain. “Once. I had a fry-up.” He’s going to need a minute.",
      ],
    };
  }
  if (met === 0) {
    return {
      speaker: DANCER,
      lines: [
        "His name’s Rafael, he’s from Seville, and he’s better looking than anybody has a right to be. Lord Gravy asks if he’s got a sister.",
        "“I have four. I showed them your photo.” And? “Three of them moved to Portugal.”",
        `“The other one laughed. She’s dancing in ${where ?? "London"}. I didn’t tell you that.”`,
      ],
    };
  }
  if (where) {
    return { speaker: "Rafael", lines: ["“You again. She said you’d be damp.”", `“She’s dancing in ${where} today. Please have a wash first.”`] };
  }
  return {
    speaker: "Rafael",
    lines: [
      met < INES_STORY.length
        ? "“She’s gone away for a few weeks. It’s not because of you.” He thinks about it. “It’s completely because of you.”"
        : "“She said 350 roasts. I said that would kill you. She said, ‘We’ll see.’ That’s nearly a yes, from her.”",
    ],
  };
};

/** One part each time he finds her, weeks apart. She walks off at the end of every one. */
export const INES_STORY: Conversation[] = [
  {
    speaker: DANCER,
    lines: [
      "She’s from Seville. She’s single. She’s just told a pigeon she’d marry the first man who could make a decent gravy.",
      "Lord Gravy has practised for this every day for eleven years. He opens his mouth. “Potato,” he says.",
      "She waits, in case there’s more. There isn’t. She picks up her skirts and goes. He thinks it went really well.",
    ],
  },
  {
    speaker: DANCER,
    lines: [
      "It’s HER. He’s spent weeks on a speech, and written it on his hand in gravy. He looks at his hand. He has licked his hand.",
      "“You’re the potato man,” she says. She REMEMBERS him. He nods so hard that his crown falls down a drain.",
      "By the time he’s fished it out, she’s halfway down the street.",
    ],
  },
  {
    speaker: DANCER,
    lines: [
      "“I’m Inés,” she says. It’s the most beautiful thing anybody has ever told him. “And you are?”",
      "He panics. “ALSO Inés.”",
      "She looks at him for a long time. “Adiós, Inés.” And she’s off.",
    ],
  },
  {
    speaker: "Inés",
    lines: [
      "“So, Other Inés. What do you do?” He tells her about gravy granules. He shuts his eyes, for feeling.",
      "He does the early years. He does THICKNESS. After forty minutes he opens them again. She left during the introduction.",
      "She’s dropped a castanet. He’s going to give it back. He’s going to be NORMAL about it.",
    ],
  },
  {
    speaker: "Inés",
    lines: [
      "He gives her the castanet. He’s polished it. It’s the only clean thing he’s ever owned.",
      "She clacks it, and gravy goes up the wall. He’d been keeping some in there for emergencies. She licks her thumb. “Needs salt.”",
      "NOBODY has ever talked to him like that. He has to sit down on a stranger. When he looks up, she’s going.",
    ],
  },
  {
    speaker: "Inés",
    lines: [
      "“My brother says you’re a strange, damp man who’ll never stop eating.” Lord Gravy asks which part was the warning.",
      "“Then prove it. Have 350 roasts. If you still want to talk to me about potatoes after that, I’ll listen to ONE sentence.”",
      "She goes. 350. He works it out on his fingers, then on a pigeon’s. He’s already got the sentence. It’s “Potato.”",
    ],
  },
];

export const beanieOffer = (price: number, purse: number): Conversation => ({
  speaker: "A man selling hats",
  lines: [
    "“Union Jack beanies! Proper British! Knitted by the Queen’s own nan!” The label says “Made in Not Here”.",
    purse >= price ? `${money(price)}. Lord Gravy already has a crown. He wants to wear both.` : `${money(price)}. He has ${money(purse)}. “It’s a FIVER, mate, not a mortgage.”`,
  ],
});
export const BEANIE_BOUGHT: Conversation = {
  speaker: "A man selling hats",
  lines: ["The crown’s gone straight through it. “Suits you, sir. Very ventilated.”", "Three people immediately ask him the way to Buckingham Palace. He sends them to Croydon."],
};
export const beanieAgain = (isOn: boolean): Conversation => ({
  speaker: "A man selling hats",
  lines: [isOn ? "“Still wearing it! Most people come to their senses by Bond Street.”" : "“Where’s your HAT? You’ll catch your death. Or worse, you’ll look local.”"],
});

export const punkOffer = (price: number, purse: number, hasPotato: boolean, hasTattoo: boolean): Conversation => {
  const speaker = "Two punks on the bridge";
  if (purse < price) {
    return { speaker, lines: ["“Photo with us, mate? Quid.”", "He hasn’t got a quid. “Anarchy’s free, mate. Photos aren’t.”"] };
  }
  if (hasPotato) {
    return { speaker, lines: ["“Here, you’re the potato bloke! Can we get a photo with you?”", "“Still a quid, though.”"] };
  }
  if (hasTattoo) {
    return { speaker, lines: ["“Nice ink, mate. What is it?” He doesn’t want to talk about it.", "“Photo? Quid.”"] };
  }
  return { speaker, lines: ["“Photo with us, mate? Quid.”", "It’s the only business in Camden that hasn’t become a phone shop."] };
};
export const PHOTO_TAKEN = [
  "Click. He blinked.",
  "Lovely. There’s a thumb over most of it.",
  "“Nice crown. Very establishment.”",
  "“Say peas!” He did not say peas.",
];

export const INTRO: Conversation = {
  speaker: "Sunday. Camden Town.",
  lines: [
    "Lord Gravy wants a roast. Between him and lunch: a dead Northern line, a load of evil peas and £10 to his name.",
    "That won’t buy a roast round here. Over the bridge, The Enterprise needs its empties collecting.",
    "Peas have no business on a roast dinner. You have a ladle. You know what to do.",
  ],
};

const BEATEN_BY = {
  peas: "Beaten up by peas. Actual peas. Lord Gravy wakes on the top deck with a stranger’s kebab on his knee.",
  gravy:
    "Nearly drowned by gravy with the consistency of tap water. Lord Gravy wakes on the top deck, damp and livid.",
  elon: "Run over by a truck that drives itself, badly. Lord Gravy wakes on the top deck with a tyre mark on his cape.",
  traffic: "Knocked flying in Camden, and shouted at for denting it. Lord Gravy wakes on the top deck. At least this one stopped.",
  towpathCyclist: "Run over on a towpath by a man training for a race that nobody has organised. Lord Gravy wakes on the top deck with a tyre mark up his cape.",
  cyclist: "Flattened by a bicycle, on a pavement, while being told it was his fault. Lord Gravy wakes on the top deck, dinging faintly.",
  canal: "Knocked into the canal by somebody in lycra, who didn’t stop because of their heart rate. Lord Gravy wakes on the top deck with a duck in his tights.",
  yorkie: "Run down by a Yorkshire pudding that somebody forgot about in 2009. Lord Gravy wakes on the top deck, smelling of toast.",
};

export const nightBus = (fare: number, by: keyof typeof BEATEN_BY): Conversation => ({
  speaker: "The night bus",
  lines: [
    BEATEN_BY[by],
    fare > 0
      ? `The bus went all round London and dumped him somewhere inconvenient. He is ${money(fare)} lighter and refuses to discuss it.`
      : "The bus has dumped him somewhere inconvenient. He was already skint, so there was nothing to take.",
  ],
});

export const DAVE_OFFER: Conversation = {
  speaker: "Dripping Dave",
  lines: [
    "“Psst. Your Lordship. Gravy granules. Uncut. You could stand a spoon in it.”",
    "“There’s people on this High Street who’ve been served watery gravy. They’re desperate. They’re licking Yorkshires.”",
    "“Shift five helpings for me and I’ll tell you about the Golden Roast Potato. If the Gravy Standards Officer sees you with it, LEG IT. If you’re in the red bit, she can see you.”",
  ],
};

export const daveWaiting = (left: number): Conversation => ({
  speaker: "Dripping Dave",
  lines: [
    `“${left} more to shift. If you run out, there’s tins all over Camden. Don’t ask why. I’m not well.”`,
  ],
});

export const DAVE_ON_ELON: Conversation = {
  speaker: "Dripping Dave",
  lines: [
    "“Beautiful work. The whole street’s thickened. Now, the Golden Roast Potato. I had a map.”",
    "“King Elon’s nicked it. He’s bought the park, sacked the squirrels and he’s charging eight quid a month to look at the grass.”",
    "“Over the bridge, turn left, the big green bit. His truck drives itself, which is the good news. Let it crash, then ladle the smug git.”",
  ],
};

export const DAVE_REMINDER_ELON: Conversation = {
  speaker: "Dripping Dave",
  lines: ["“The park behind the market. Big green bit, over the bridge and left. Wait till he hits a tree. He always hits a tree.”"],
};

/** Each clue points at something in the review of the pub where the potato is. */
const CLUES: Record<string, { map: string; short: string }> = {
  "michael-nadra": {
    map: "The map shows a potato in a very, very dark corner, and a bill for some gravy.",
    short: "Potato clue: eat at the place with the darkest corner in London",
  },
  guanabana: {
    map: "The map shows a potato, a pile of books and a gravy boat that’s on fire.",
    short: "Potato clue: eat at the place with the fiery gravy",
  },
  "yorkshire-burrito": {
    map: "The map shows a potato that has been rolled up in something. There’s a bin next to it, looking sad.",
    short: "Potato clue: eat the roast you can hold in one hand",
  },
  "bull-and-last": {
    map: "The map shows a potato, a stag and a fork the size of a garden rake. It’s a long way north.",
    short: "Potato clue: eat at the pub with a stag on the wall and a massive fork",
  },
  "spread-eagle": {
    map: "The map shows a potato, a pub, and two men with enormous beards seizing the means of roast production.",
    short: "Potato clue: eat at the pub with bearded communists on the wall",
  },
  "lord-southampton": {
    map: "The map shows a potato, surrounded by wood panelling and dark green wallpaper.",
    short: "Potato clue: eat at the pub with dark green wallpaper",
  },
};

export const elonBeaten = (potatoAt: string, hasPotato: boolean): Conversation => ({
  speaker: "King Elon has been gravied",
  lines: [
    "He is dripping. He says it was a joke, that he actually won, and that gravy is a woke mind virus. Then he bans himself.",
    hasPotato
      ? "Dave’s map is on the seat. It leads to the potato that Lord Gravy already has. Marvellous. All that for nothing."
      : CLUES[potatoAt].map,
    "Dave texts: “Had a word with the Lord Southampton. They’ve got a table for you now. Don’t mention my name.”",
  ],
});

export const daveAfter = (potatoAt: string, hasPotato: boolean): Conversation => ({
  speaker: "Dripping Dave",
  lines: hasPotato
    ? ["“You found it! Can I touch it? No? Can I smell it?”"]
    : [
        CLUES[potatoAt].map,
        "“So have a nose round the pubs till one matches. Then buy the roast and check the spuds. I’d come, but I’m barred from potatoes.”",
      ],
});

export const FULLY_BOOKED: Conversation = {
  speaker: "The Lord Southampton",
  lines: [
    "Fully booked. Lord Gravy points at his crown. Still fully booked.",
    "He needs somebody who knows somebody. Possibly somebody in a big coat, by the canal.",
  ],
};

const TITLES: [number, string][] = [
  [90, "Lord of All Gravies"],
  [60, "A Big Cheese Sauce"],
  [30, "Somebody"],
  [10, "That Bloke in the Crown"],
];
export const reputationTitle = (reputation: number) => TITLES.find(([from]) => reputation >= from)?.[1] ?? "Nobody, With a Ladle";
export const reputationLine = (reputation: number) => `Roast Reputation: ${reputation} (${reputationTitle(reputation)})`;
export const reputationUp = (reputation: number) => `Lord Gravy is now known as: ${reputationTitle(reputation)}`;
export const passportNotBefore = (year: number) => `Not until ${year}`;
export const passportNeeds = (needs: number) => `Needs a Roast Reputation of ${needs}`;

const NEVER_HEARD = [
  "“Lord WHO? Never heard of you. Is it a stag do?”",
  "“You can’t just walk in here in a cape and expect a table, love. Who’ve you roasted?”",
  "“Do people know you? No, I mean do they know you in a GOOD way?”",
];
/** Said by a customer, so that nothing is made up about the real place. */
export const notHeardOfHim = (reputation: number, needs: number, random: () => number = Math.random): Conversation => ({
  speaker: "Somebody with a table",
  lines: [
    NEVER_HEARD[Math.floor(random() * NEVER_HEARD.length)],
    `“Come back when you’ve got a Roast Reputation of ${needs}. You’re on ${reputation}. My nan’s on ${needs + 11}.”`,
    "“Eat some roasts. Score them properly. Find something golden. And do something about those tights.”",
  ],
});

const NO_TABLE = [
  "“Do you seriously think you’ll get a table on Mother’s Day? Fool.”",
  "“A table? On Mother’s Day? I booked this in the womb, you muppet.”",
  "“No booking, on Mother’s Day? And you’ve come dressed as a king. King of what, bad planning?”",
  "“It’s Mother’s Day, you absolute turnip. Have you even rung yours?”",
];
/** Said by a customer, so that no real pub's staff are made out to be rude. */
export const mothersDayFull = (tableAt?: string, random: () => number = Math.random): Conversation => ({
  speaker: "Somebody’s mum",
  lines: [
    NO_TABLE[Math.floor(random() * NO_TABLE.length)],
    tableAt
      ? `“${PUB_WORDS[tableAt].name} has had a cancellation. Go on, sod off. And stand up straight.”`
      : "“There isn’t a table left in Camden. Go home and ring your mother.”",
  ],
});
export const MOTHERS_DAY_TABLE =
  "One table left. Somebody forgot to tell their mum. She’s outside, and she knows whose table this was.";

export const ALL_EGGS: Conversation = {
  speaker: "The Easter Egg Hunt",
  lines: [
    "All five eggs! Lord Gravy has beaten a field of toddlers, and he isn’t sorry.",
    "He wins £10 and a certificate with a rabbit on it. He asks if the rabbit comes with gravy.",
  ],
};
export const eggFound = (found: number, all: number) => `Egg! ${found} of ${all}. He ate the foil.`;

export const POTATO_FOUND: Conversation = {
  speaker: "A Golden Roast Potato!",
  lines: [
    "There, under the last bit of Yorkshire. Crispy. Golden. Fluffy in the middle. Lord Gravy makes a noise that clears the next table.",
    "He weeps. He proposes to it. He is asked to keep it down.",
    "That’s Camden’s golden potato. The rest are out there, somewhere in London, going cold. Somebody by Oxford Circus must have smelt something.",
  ],
};

/** From the woman with the white cane, once he has the first one. */
export const huntBegins = (): Conversation => ({
  speaker: "A woman with a white cane",
  lines: [
    "“That’s a golden potato in your pocket. Or you’re very pleased to smell me. There’s ANOTHER one, you know.”",
    "“It’s in one of the six best roasts round here: The Devonshire, Blacklock, Sussex Bar & Restaurant, Ember Yard, The Duke of Wellington, or The Baring, over in Islington.”",
    "“I heard somebody run past with it in a napkin. Five people SAW them: Anita Basting, the man with the terrible hats, Sharon in Soho Square, Rafael in Notting Hill and Sir Justin Jugg.”",
    "“Four of them will tell you the truth. One’s a liar. It’ll be the one who’s never enjoyed a potato.”",
  ],
});
const WITNESS_NAMES: Record<Witness, string> = {
  anita: ANITA_NAME,
  beanies: "The hat man",
  "flamenco-soho": "Sharon",
  "flamenco-notting-hill": "Rafael",
  "speakers-corner": RIVAL,
};
const WHERE_THEY_ARE: Record<Witness, string> = {
  anita: "Anita Basting, on Old Compton Street",
  beanies: "the hat man, outside Oxford Circus",
  "flamenco-soho": "Sharon, in Soho Square",
  "flamenco-notting-hill": "Rafael, in Notting Hill",
  "speakers-corner": "Sir Justin Jugg, at Speakers’ Corner",
};
type Clue = { line: string; note: string };
const WITNESS_CLUES: Record<Witness, { yes: Clue; no: Clue }> = {
  anita: {
    yes: { line: "“It never left Soho, darling. Neither do I, except for the court dates.”", note: "it’s in Soho" },
    no: { line: "“It’s not in Soho. Nothing that hot gets past me, darling. I’ve got a LIST.”", note: "it’s not in Soho" },
  },
  beanies: {
    yes: { line: "“Went somewhere dear. More than twenty quid for a DINNER! That’s four hats, that is.”", note: "the roast costs more than £20" },
    no: { line: "“Went somewhere cheap. Under twenty quid for the lot. I’d have gone in myself, but who’d watch the hats?”", note: "the roast costs less than £20" },
  },
  "flamenco-soho": {
    yes: { line: "“They’d BOOKED, love. Weeks ahead. I can’t get my hips seen that quick.”", note: "you have to book weeks ahead" },
    no: { line: "“Walked straight in, no booking. Cheeky, I thought. Nice bum, though.”", note: "you don’t have to book" },
  },
  "flamenco-notting-hill": {
    yes: { line: "“The menu was in Spanish. I had a little cry. Then I saw the price, and I had a big one.”", note: "the menu’s in Spanish" },
    no: { line: "“There was no Spanish on the menu. Not one word. I asked for ‘patatas’, and they called somebody.”", note: "there’s no Spanish on the menu" },
  },
  "speakers-corner": {
    yes: { line: "“It’s in SOHO. I would never lie about a potato. I’ve never even LIKED one.”", note: "it’s in Soho" },
    no: { line: "“It is NOT in Soho. I would never lie about a potato. I’ve never even LIKED one.”", note: "it’s not in Soho" },
  },
};
const clueOf = (witness: Witness, isYes: boolean) => WITNESS_CLUES[witness][isYes ? "yes" : "no"];
export const clueFrom = (witness: Witness, isYes: boolean): Conversation => ({
  speaker: WITNESS_NAMES[witness],
  lines: ["Lord Gravy asks about a golden potato. He does the actions.", clueOf(witness, isYes).line],
});
/** For the front of his passport, so that he doesn't have to remember it all. */
export const huntNotes = (hunt: Hunt): string[] =>
  WITNESSES.filter((witness) => hunt.heard.includes(witness)).map((witness) => `${WITNESS_NAMES[witness]} says ${clueOf(witness, says(hunt, witness)).note}.`);
export const HUNT_PLACES = "The potato’s in The Devonshire, Blacklock, Sussex, Ember Yard or The Duke of Wellington. One witness is lying.";
export const huntReminder = (hunt: Hunt): Conversation => {
  const [next] = stillToAsk(hunt);
  return {
    speaker: "A woman with a white cane",
    lines: next
      ? [`“Found it yet? No. I’d have heard the crying. Try ${WHERE_THEY_ARE[next]}.”`]
      : ["“That’s all five. Now bin the liar, and see which pub’s left. It’s all in your passport.”", "“Use your head. It’s the thing holding the crown up.”"],
  };
};
export const huntObjective = (hunt: Hunt | null): string => {
  if (!hunt) return "Ask the woman with the white cane, by Oxford Circus, about potatoes";
  if (hunt.isFound) return "";
  const [next] = stillToAsk(hunt);
  return next ? `Potato witnesses ${hunt.heard.length}/${WITNESSES.length} · Ask ${WHERE_THEY_ARE[next]}` : "Who’s lying? Check your passport, then eat at the pub that’s left";
};
export const WRONG_PUB: Conversation = {
  speaker: "No potato",
  lines: ["He checks under the Yorkshire, in the gravy and down the back of the chair. It’s not here. He’s found a pound, though, and somebody’s tooth."],
};
export const SECOND_POTATO_FOUND: Conversation = {
  speaker: "ANOTHER Golden Roast Potato!",
  lines: [
    "There, at the bottom of the gravy, wrapped in a napkin. Golden. Crackling. Lord Gravy screams, and somebody’s wine goes off.",
    "He takes out the first one, and introduces them. They don’t get on.",
    "Two! Somewhere on Oxford Street, a woman with a white cane says “Told you” to nobody at all.",
  ],
};

type Progress = {
  stage: "new" | "dealing" | "elon" | "clue";
  sales: number;
  salesNeeded: number;
  granules: number;
  elonHits: number;
  elonHitsNeeded: number;
  potatoAt: string;
  hasPotato: boolean;
};
/** The one-line reminder of what to do next. */
export const objective = (p: Progress): string => {
  if (p.stage === "new") return p.hasPotato ? "" : "See the man by the canal";
  if (p.stage === "dealing") {
    if (p.sales >= p.salesNeeded) return "Go back to Dave by the canal";
    if (p.granules === 0) return `Find a tin of granules · Sold ${p.sales}/${p.salesNeeded}`;
    return `Sell granules, unseen · Sold ${p.sales}/${p.salesNeeded}`;
  }
  if (p.stage === "elon") return `Ladle King Elon in the park, over the bridge and left · ${p.elonHits}/${p.elonHitsNeeded}`;
  return p.hasPotato ? "" : CLUES[p.potatoAt].short;
};

/** Short lines that flash up mid-action. One is picked at random. */
/** Said by people he passes on the street. Any of them might say any of these. */
export const MUTTERINGS = [
  "“I’m not lost. The map’s lost.”",
  "“Seven quid for a pint. I’ve had cheaper holidays.”",
  "“He said he was two minutes away. He’s in Croydon.”",
  "“I only came out for milk. That was Thursday.”",
  "“She put ketchup on a roast. We don’t speak now.”",
  "“I’m basically vegan, apart from the meat.”",
  "“Don’t look now, but that man’s got a ladle.”",
  "“I can nearly afford a door in Zone 4.”",
  "“My flat’s got lovely views of my other wall.”",
  "“The Northern line’s fine. It’s the trains that are the problem.”",
  "“I said no peas. He looked me in the eye and brought peas.”",
  "“It’s artisan, so it’s small and it’s cold.”",
  "“I’m on a diet. This is a walking pasty.”",
  "“Can you smell gravy?”",
  "“We queued for an hour. No idea what for.”",
  "“My therapist says I have to let go of the Yorkshire pudding thing.”",
  "“I’m not drunk, I’m just emotionally horizontal.”",
  "“He’s a DJ. Well, he’s got a laptop.”",
  "“I stood on the left once. In 2009. I still think about it.”",
  "“It’s only three stops. So, about an hour and a half.”",
  "“Somebody spoke to me on the Tube. I’ve called the police.”",
  "“It’s a studio flat. The shower’s in the oven.”",
  "“He lives in Zone 6. We’ll never see him again.”",
  "“I haven’t been south of the river since my passport ran out.”",
  "“The bus said ‘terminates here’. ‘Here’ was a hedge.”",
  "“I’ve lived here ten years and I’ve never met a neighbour. Bliss.”",
  "“It’s not a cupboard, it’s a ‘compact second bedroom’.”",
  "“A fox looked at me like I owed it money.”",
  "“I told him I’m not Spanish, I’m from Luton. He said, ‘So, maybe?’”",
  "“That pigeon’s got one foot and a better social life than me.”",
  "“Brunch was thirty quid. It was an egg.”",
  "“Replacement bus service. The three worst words in English.”",
  "“I moved here for the theatre. I’ve been to Nando’s.”",
  "“There’s a new coffee place where the old coffee place was.”",
  "“I gave a tourist directions. God knows where he is now.”",
  "“It’s stopped raining. Quick, everyone take your clothes off.”",
  "“My landlord’s fixed the damp. He’s painted it.”",
  "“A man on the night bus ate a whole lasagne. With his hands.”",
  "“You can walk it quicker. You can crawl it quicker.”",
  "“I’ve been ‘five minutes away’ since Euston.”",
  "“He tapped in and forgot to tap out. He owes them his house.”",
];
/** Only said in the place they're about. */
export const LOCAL_MUTTERINGS = {
  market: [
    "“I came for a jacket. I’ve got a bong and a noodle.”",
    "“Free sample? That’s my lunch sorted. And my tea.”",
    "“Forty quid? It says ‘Made in Leicester’.”",
    "“Everything’s vintage if you don’t wash it.”",
    "“I’ve had eleven free samples off that man. He knows my name now.”",
    "“Do you do this skull in a medium?”",
    "“I haggled him down to the price on the label.”",
    "“That falafel’s looking at me.”",
  ],
  canal: [
    "“You could swim in there. You’d come out with a different face.”",
    "“I saw a fish once. It was wearing a crisp packet.”",
    "“He’s sold his flat and bought a boat. He’s five foot under a tap.”",
    "“A jogger just shouted ‘ON YOUR RIGHT’. He was on my left.”",
    "“It’s our Venice, but with more trolleys.”",
    "“The punks are lovely. One of them does my tax return.”",
    "“That duck’s had more chips than me today.”",
    "“How does the lock work? No, don’t show me. I’ve seen the YouTube.”",
  ],
  "high-street": [
    "“Is that a real boot? Who’s it FOR?”",
    "“The train’s stopped on the bridge again. I think it likes the view.”",
    "“That’s the Overground. It goes to Hackney Wick, like everybody’s nephew.”",
    "“I got my nose pierced here in 1994. Went to work Monday. Got sacked.”",
    "“Camden was better before. Before what? Just before.”",
    "“Three number 24s at once. It’s like Christmas.”",
    "“I only wanted normal trousers. In CAMDEN. What was I thinking?”",
    "“Everyone in this street’s in a band. Nobody’s in a good one.”",
    "“Meet me outside the Tube, she said. With the other nine thousand people.”",
    "“He dresses like a vampire and works in Boots.”",
    "“I’ve been offered six things since the station. One was a hat.”",
  ],
  "primrose-hill": [
    "“You can see my flat from here. Well, you can see Croydon.”",
    "“The dog’s called Tarquin. The child’s called Biscuit.”",
    "“That pushchair cost more than my car.”",
    "“We came up for the sunrise. It’s four in the afternoon.”",
    "“I’m sure that’s somebody famous. No. It’s a man with a scarf.”",
    "“It’s a village, really. With eleven estate agents.”",
    "“I carried a picnic up here and I’ve forgotten the forks.”",
  ],
  "regents-park": [
    "“You can hear the zoo for free if you stand by the hedge.”",
    "“Was that a gibbon? No, it’s Darren.”",
    "“I hired a pedalo. I’ve seen things.”",
    "“It’s a lovely park. Shame about the seventeen boot camps.”",
    "“A goose has got my sandwich. I’m not going back for it.”",
    "“You can’t have a barbecue here. I asked. Then I cried.”",
  ],
  zoo: [
    "“That penguin’s got a better coat than you, Keith.”",
    "“Mummy, why’s the King outside the cage?”",
    "“We didn’t go in. We’ve got a fence and a sandwich.”",
    "“I’ve adopted a dung beetle. He never writes.”",
    "“The gorilla looked at me like my ex did.”",
    "“It’s all fun and games till a llama spits in your Fanta.”",
  ],
  "baker-street": [
    "“There’s no 221B. There’s a gift shop and a man called Gary.”",
    "“I’ve deduced that it’s raining, Mark. I’m WET.”",
    "“Forty minutes’ queue for a waxwork of a weatherman.”",
    "“They do a Master’s in spreadsheets. It’s eighty grand.”",
    "“Are you getting the sax solo stuck in your head? Every time.”",
  ],
  "kentish-town": [
    "“There’s nothing wrong with Kentish Town. That’s what’s wrong with it.”",
    "“It’s up and coming. It’s been up and coming since 1986.”",
    "“I’m not lost. I’m between Camden and somewhere nice.”",
    "“That goat’s had my scarf. It didn’t even like it.”",
    "“We’ve got four coffee shops and they’re all called Bean something.”",
    "“It’s nowhere near Kent. I’ve written to them.”",
  ],
  harrow: [
    "“It’s not London. It’s just got the same bins.”",
    "“I went into town once. I had to have a lie down.”",
    "“We’re basically the countryside. I saw a cow on a carton.”",
    "“It’s only fifteen minutes to Baker Street. We don’t tell people.”",
    "“I only moved here for six months. That was in 1997.”",
    "“If I sneeze up here, they hear it in Pinner.”",
  ],
  soho: [
    "“That place is opening soon. It’s been opening soon since Easter.”",
    "“I came here for one drink in 1987.”",
    "“That was a legendary nightclub. It’s a salad now.”",
    "“You can get anything in Soho, except a seat.”",
    "“Is this a queue or is it art?”",
    "“I’ve just been charged a cover charge for a doorway.”",
  ],
  heath: [
    "“I swam in the ponds. I can’t feel anything below the eyebrows.”",
    "“We’ve been lost on the Heath since breakfast. Tuesday’s breakfast.”",
    "“That’s not a wolf. That’s a cockapoo called Hugo.”",
    "“My kite’s in that tree. So’s last year’s.”",
    "“It’s five degrees warmer down in Camden. And ten degrees ruder.”",
    "“I only came up here to look down on people.”",
    "“There’s mud, there’s Hampstead mud, and there’s what’s on my trousers.”",
  ],
};
export type Locality = keyof typeof LOCAL_MUTTERINGS;
/** Mixed in with the others while an event is on. */
export const EVENT_MUTTERINGS: Partial<Record<EventId, string[]>> = {
  christmas: [
  "“I’ve done all my shopping. Everyone’s getting socks.”",
  "“We said presents under a fiver. It’s not going well.”",
  "“My nan’s put sprouts in the trifle.”",
  "“Two turkeys. For four people. He won’t say why.”",
  "“It’s not Christmas till somebody cries in a car.”",
  "“I asked for bread sauce and he asked me why.”",
  "“That’s my third mince pie. This hour.”",
  "“If I hear Wham! again I’m moving to Spain.”",
  ],
  halloween: [
    "“My mate’s come as a ghost. It’s a fitted sheet.”",
    "“I’ve come as my ex. Terrifying, isn’t it?”",
    "“That’s not a costume. That’s my uncle.”",
    "“I’m not dressed up. Why, what have you heard?”",
    "“It said ‘flame resistant’. That’s not very reassuring.”",
    "“Somebody gave me a satsuma. A satsuma!”",
    "“We ate all the sweets, so we’re hiding with the lights off.”",
    "“Woo. Sorry. Woo.”",
  ],
  "bonfire-night": [
    "“That’s forty quid gone up, and it went ‘pfft’.”",
    "“The dog’s been under the bed since Tuesday.”",
    "“Ooooh. Aaaah. Can we go home now?”",
    "“I wrote my name with a sparkler. Nobody saw. I’m called Bartholomew.”",
    "“Is it dark already? It’s lunchtime.”",
    "“He’s never let anyone else light them. That’s why he’s got no fence.”",
  ],
};
/**
 * What each sort of person in Soho says to themselves, or at Lord Gravy, and what two of them say to each
 * other. The drag queens and the gay men get the jokes. They are never the joke, and he usually is.
 */
export const SOHO_LINES = {
  drag: {
    mutterings: [
      "“Nice crown, love. Did it come with a burger?”",
      "“Is that a cape, or did you lose a fight with some curtains?”",
      "“Put the ladle away, darling. Buy me a drink first.”",
      "“Brown? With GOLD? Who hurt you, sweetheart?”",
      "“I’m not late, darling. Everybody else was early and ugly.”",
      "“I’ve got tights older than you, and they’ve had more fun.”",
      "“You’ve something on your chin, love. Oh. It’s another chin.”",
      "“That’s the biggest spoon I’ve seen since my second husband.”",
    ],
    chats: [
      ["“Is he a king?”", "“Babe, I’ve met queens. That’s a buffet.”"],
      ["“Does my wig look too big?”", "“There’s no such thing. Get in the lift sideways.”"],
      ["“What time are you on?”", "“When they’ve suffered enough.”"],
      ["“He’s got gravy on his cape.”", "“That’s the only thing holding it together.”"],
    ],
  },
  gay: {
    mutterings: [
      "“Love the crown. Hate everything under it.”",
      "“One drink, I said. That was Friday.”",
      "“He’s wearing gravy. Not the colour. Actual gravy.”",
      "“I came out for brunch. I also came out in 1998.”",
      "“That’s not a gym bag. It’s emergency sequins.”",
      "“My ex is in there. And there. And behind that bar.”",
      "“Somebody take that man to a mirror.”",
      "“It’s not a phase, Mum. It’s a jumpsuit.”",
    ],
    chats: [
      ["“Is that a look?”", "“It’s a cry for help with a ladle.”"],
      ["“Shall we have a quiet one?”", "“Shall we have a WHAT?”"],
      ["“Would you?”", "“I’d hose him down first.”"],
      ["“Who’s that waving?”", "“My husband. Keep walking.”"],
    ],
  },
  theatre: {
    mutterings: [
      "“I’m resting. Since 2004.”",
      "“I was third sheep from the left. People WEPT.”",
      "“I don’t order a sandwich, darling. I DELIVER it.”",
      "“My Hamlet was four hours long. The audience wasn’t.”",
      "“That man has PRESENCE. Or is it onions?”",
      "“And that’s when I said, ‘THIS is my light!’ It was a fridge.”",
    ],
    chats: [
      ["“You were MARVELLOUS.”", "“I was the understudy. For a door.”"],
      ["“Did you cry?”", "“I saw the ticket price and sobbed.”"],
      ["“What’s my motivation?”", "“The last train’s at ten.”"],
    ],
  },
  media: {
    mutterings: [
      "“Let’s have a quick catch-up about the catch-up.”",
      "“I love it. Could it be completely different?”",
      "“We’re not an agency. We’re a feeling.”",
      "“It’s gravy, but for people who hate gravy.”",
      "“I’ll circle back. I’ve been circling since March.”",
      "“Who’s the guy with the ladle? Is he a brand?”",
    ],
    chats: [
      ["“Can we take this offline?”", "“We’re in a park.”"],
      ["“What if the logo was a smell?”", "“You’re a genius. Beef.”"],
      ["“Let’s touch base.”", "“Please don’t touch my base.”"],
    ],
  },
  hen: {
    mutterings: [
      "“WHERE’S KAREN? WE’VE LOST KAREN!”",
      "“The map says we’re in Bath.”",
      "“Is he the stripper? He’s brought a LADLE!”",
      "“Everyone stay together! Where’s everyone?”",
      "“I’ve cried twice and it’s not even two o’clock.”",
    ],
    chats: [
      ["“Which way’s the bar?”", "“Which way’s DOWN?”"],
      ["“I LOVE you.”", "“We met on the train.”"],
      ["“Have you got the bride?”", "“I thought YOU had the bride.”"],
    ],
  },
  society: {
    mutterings: [
      "“I make that forty-one decibels. Somebody LAUGHED.”",
      "“We’ve objected to the pigeons. They were cooing.”",
      "“I come in from Surrey specially, to be kept awake.”",
      "“Is that fun? It looks like fun. Write it down.”",
      "“This was a nice quiet area. In 1640.”",
      "“I don’t LIVE here. That’s not the point. Shh.”",
      "“No music after noon. No noon, ideally.”",
      "“Is that ladle LICENSED?”",
    ],
    chats: [
      ["“Somebody’s enjoying a sandwich.”", "“Outside? With his MOUTH?”"],
      ["“Do any of us actually live in Soho?”", "“God, no. It’s far too noisy.”"],
      ["“What are we against today?”", "“Chairs.”"],
      ["“I heard a saxophone.”", "“Sit down. Breathe. Did it see you?”"],
    ],
  },
} satisfies Record<string, { mutterings: string[]; chats: [string, string][] }>;
export type SohoLocal = keyof typeof SOHO_LINES;
/** The same, for Oxford Street and Notting Hill. */
const WEST_LINES = {
  tourist: {
    mutterings: [
      "“It’s blue. Is it THE blue? Hold it next to the photo.”",
      "“We’ve seen eleven blue doors. I’ve cried at nine.”",
      "“He’s in costume. Give him a pound. No, a small one.”",
      "“It says turn left at the pink house. They’re ALL pink.”",
      "“Is that man the King? He’s shorter than on the money.”",
      "“I’ve walked for three hours, and I’ve bought a magnet.”",
    ],
    chats: [
      ["“Is this the door from the film?”", "“That’s a bin store, Susan.”"],
      ["“What’s that brown smell?”", "“Heritage.”"],
      ["“Shall we knock?”", "“We knocked yesterday. He threw a shoe.”"],
    ],
  },
  vintage: {
    mutterings: [
      "“It’s not broken. It’s PRE-LOVED.”",
      "“Nine pounds for this lamp. It doesn’t work. That’s how you know.”",
      "“That’s a proper antique, that ladle. Shame about the handle. And him.”",
      "“I only buy chairs that have been through something.”",
      "“It’s got woodworm, but they’re ORIGINAL woodworm.”",
      "“Is that cape vintage, or just dirty?”",
    ],
    chats: [
      ["“How old is it?”", "“It’s from a different time.” “When?” “Thursday.”"],
      ["“Is that a real Victorian teapot?”", "“It’s a real Victorian’s teapot. She wants it back.”"],
      ["“What does it do?”", "“It’s forty quid.”"],
    ],
  },
  barnaby: {
    mutterings: [
      "“I’m basically homeless. Daddy’s doing up the kitchen.”",
      "“I don’t believe in money. Can you get this?”",
      "“I found myself in Goa. I’d been behind a yurt.”",
      "“My flat’s only got the one garden.”",
      "“It’s not a trust fund. It’s a trust JOURNEY.”",
      "“Roast dinner’s so colonial. Is there crackling?”",
    ],
    chats: [
      ["“Barnaby!”", "“Barnaby!”"],
      ["“What do you do?”", "“I’m between ponies.”"],
      ["“I made this necklace myself.”", "“It’s pasta, Barnaby.” “It’s ARTISAN pasta.”"],
    ],
  },
} satisfies Record<string, { mutterings: string[]; chats: [string, string][] }>;
export type WestLocal = keyof typeof WEST_LINES;
const EAST_LINES = {
  commuter: {
    mutterings: [
      "“It’s Sunday. Why am I running? WHY am I running?”",
      "“Platform nought. Who has a platform NOUGHT?”",
      "“The 14:03’s the 13:03. The 13:03’s in Peterborough.”",
      "“I’m on the train. No, I’m NOT on the train. That’s the problem.”",
      "“Does this train have a toilet? Does it have a FLOOR?”",
      "“I’ve paid ninety quid to stand next to a bin till Leeds.”",
    ],
    chats: [
      ["“Is this the quiet carriage?”", "“It’s the Euston Road, Alan.”"],
      ["“Have we missed it?”", "“We’ve missed all of them. Have a pasty.”"],
      ["“What’s the delay?”", "“A swan. It’s got a ticket.”"],
    ],
  },
  sourdough: {
    mutterings: [
      "“I’ve called my starter Clint. Clint Yeastwood.”",
      "“We can’t go away. Who’d feed the bread?”",
      "“Nine pounds a loaf, and you can’t get a knife in it.”",
      "“It’s meant to have holes. You’re paying for the holes.”",
      "“That man smells of beef. I’ve been vegan since breakfast.”",
      "“We moved here for the community. We’ve blocked them all.”",
    ],
    chats: [
      ["“You KILLED it, Jasper. You killed Doughlene.”", "“You said she needed space.”"],
      ["“It’s overproved.”", "“YOU’RE overproved, Miranda.”"],
      ["“My mother likes sliced white.”", "“Then she can sleep in the car.”"],
    ],
  },
  brunch: {
    mutterings: [
      "“It’s bottomless. I can’t see the bottom. I can’t see the TABLE.”",
      "“I’ve had eleven mimosas and an egg.”",
      "“Ninety minutes, they said. That was Saturday.”",
      "“Is that a king? Hiya! HIYA! He waved! I’m a princess!”",
      "“I’m not crying, it’s hollandaise.”",
    ],
    chats: [
      ["“Where’s Becky?”", "“She’s bottomless, love. We’ve rung her mum.”"],
      ["“I love you SO much.”", "“We met in the queue.”"],
      ["“Shall we get some food?”", "“We’re AT brunch, Gemma.”"],
    ],
  },
} satisfies Record<string, { mutterings: string[]; chats: [string, string][] }>;
export type EastLocal = keyof typeof EAST_LINES;
const NORTH_LINES = {
  edgeless: {
    mutterings: [
      "“I’ve ripped these jeans myself. Mum’s hemmed the hole.”",
      "“I nearly got a tattoo. I’ve still got the leaflet.”",
      "“I went to a warehouse party. It was in Homebase.”",
      "“I crossed on the red man once. I went back and said sorry.”",
      "“I’m basically a rebel. I don’t rinse my yoghurt pots.”",
      "“It’s like Shoreditch here, but you can get a seat.”",
      "“I’ve started a band. We’re called Terms and Conditions.”",
    ],
    chats: [
      ["“Are you coming to the rave?”", "“What time’s it finish? I’ve got a sponge in.”"],
      ["“I live life on the edge.”", "“You live next to a Lidl, Tim.”"],
      ["“Do I look dangerous?”", "“You look like you’ve lost a library book.”"],
    ],
  },
} satisfies Record<string, { mutterings: string[]; chats: [string, string][] }>;
export type NorthLocal = keyof typeof NORTH_LINES;
const HILL_LINES = {
  villager: {
    mutterings: [
      "“I live in a village. It’s in Zone 5.”",
      "“Somebody’s parked a CAR on the ROAD.”",
      "“I’ve complained about the view. It’s got Wembley in it.”",
      "“That’s not smog, darling. That’s Neasden.”",
      "“I’ve started a petition against the other petition.”",
      "“The Tube only STOPS here. It doesn’t mean anything.”",
    ],
    chats: [
      ["“You’re not in London now, you know.”", "“My Oyster card says I am, Geoffrey.”"],
      ["“Where are you from?”", "“The bottom of the hill.” “Ah. An outsider.”"],
      ["“I can see London from the bathroom.”", "“Have you tried frosted glass?”"],
    ],
  },
  pupil: {
    mutterings: ["“The hat’s compulsory. The wind isn’t.”", "“I’ve got double Latin, and then more Latin.”", "“Sir says gravy’s a verb.”", "“My hat’s been eaten by a horse. I’ve got a note.”"],
    chats: [
      ["“What’s for luncheon?”", "“Swan, I think. Or it might be fish fingers.”"],
      ["“Is that man a king?”", "“No. He’d be in the year above.”"],
    ],
  },
} satisfies Record<string, { mutterings: string[]; chats: [string, string][] }>;
export type HillLocal = keyof typeof HILL_LINES;
export const LOCAL_LINES = { ...SOHO_LINES, ...WEST_LINES, ...EAST_LINES, ...NORTH_LINES, ...HILL_LINES };

/** The people who are only here for the photo. Asked nicely, then ruined. */
export const INFLUENCER_WORDS: Record<InfluencerId, { asks: string[]; takes: string[]; bombs: string[]; again: string[] }> = {
  "influencer-doorstep": {
    asks: [
      "“Welcome to my gorgeous home!” The door opens. It’s a man in a dressing gown. “It’s MY gorgeous home,” he says. “You’re sat on my milk.”",
      "“Would you take one of us? Get the door in. Get the wisteria in. Don’t get HIM in.”",
    ],
    takes: ["Lord Gravy takes forty photos. Thirty-nine are of his thumb. The other’s of his knee, and it’s got lovely light on it."],
    bombs: ["CLICK. He’s in the back, with the milk, doing it straight from the bottle. “You’ve RUINED it,” she says. The phone goes ping. It doesn’t stop going ping."],
    again: ["“Everybody’s asking who you are,” she says. “I’ve told them you’re the wisteria.”"],
  },
  "influencer-hill": {
    asks: [
      "“Could you move London a bit to the left?” Lord Gravy leans on it. It won’t go.",
      "She’s been up here since four for the sunset. It’s been behind her the whole time.",
    ],
    takes: ["“Say cheese!” says Lord Gravy. Nobody does. He says it himself. He says it again, slower. He’s had to sit down."],
    bombs: ["CLICK. He comes up behind her like a big hairy moon. “What’s THAT?” she says. “It’s golden hour,” says Lord Gravy, and drops his cape."],
    again: ["“We’ve had four hundred comments,” she says. “Three hundred of them want to know if it’s a bear.”"],
  },
  "influencer-lunch": {
    asks: [
      "“DON’T TOUCH IT. Nobody breathe on it.” It’s a roast dinner. It’s been out here since Thursday.",
      "“I’m just getting the gravy pour,” she says. This is the sixty-first pour. The potatoes have asked for armbands.",
    ],
    takes: ["He holds the phone. He holds it very still. He’s licked the screen."],
    bombs: ["CLICK. His whole head’s in the plate. “That was CONTENT,” she whispers. “I’m content too,” says Lord Gravy, with a parsnip up his nose."],
    again: ["“It’s my most popular post ever,” she says. “They’ve asked for you to do it to a trifle.”"],
  },
};
export const INFLUENCER_CHOICES = { take: "Take the photo", bomb: "Get in the back of it" };
/** Once he has been in all of them. */
export const GRAVY_FAMOUS = "He’s everywhere. #WhoIsGravyMan’s trending. His mum’s shared it, and she’s cropped him out.";

/** What he does to each photo on the pastel street, in the order of POSERS. */
export const IN_SHOT = [
  "CLICK. “It’s candid!” she says. It’s the ninetieth candid one.",
  "CLICK. She’s laughing at a salad. The salad’s crying.",
  "CLICK. “Act natural!” Lord Gravy acts natural. They’ve opened a window.",
  "CLICK. “I woke up like this.” So did he. He’s got a chop on his face.",
  "CLICK. She’s gazing into the distance. He’s the distance.",
  "CLICK. “Can you crop him out?” They’ve tried. He goes round the edges.",
];
export const WHOLE_STREET = "That’s the whole street. He’s in every photo. In one of them, he’s in twice.";
export const RESIDENT_ASKS: Conversation = {
  speaker: "A man who lives here",
  lines: [
    "“I only popped out for some milk,” he says. He’s in his dressing gown. “That was Tuesday. I can’t get back in. Somebody’s being carefree on my doormat.”",
    "“I painted it grey to put them off. They LOVED it. They’re calling it Sad Porridge.”",
  ],
};
export const RESIDENT_CHOICES = { clear: "Clear the street", pose: "Pose with him" };
export const RESIDENT_CLEARED: Conversation = {
  speaker: "A man who lives here",
  lines: [
    "Lord Gravy lifts one cheek. It’s the sprouts. Every phone on the street goes out of focus.",
    "The man’s in! He’s put the chain on. He’s left the milk. It’s cheese now. Lord Gravy’s having it.",
  ],
};
export const RESIDENT_POSED = "CLICK. “I don’t want to be in it,” he says. It’s got nine thousand likes. They think he’s the front door.";
export const RESIDENT_OUT_AGAIN: Conversation = {
  speaker: "A man who lives here",
  lines: ["He’s out again. “I forgot the bread,” he says.", "There’s somebody on his step already. They’ve brought a harp."],
};

/** Outside The Oxford. What they say depends on whether he has had the gravy, and whether it has been replaced. */
export const STANDARDS_WORDS: Record<"before" | "shut" | "after", Conversation> = {
  before: {
    speaker: "Two from Trading Standards",
    lines: [
      "“We’ve had a letter,” they say. It says the gravy “needs reporting to trading standards.” It’s in crayon. Lord Gravy’s got crayon in his beard.",
      "They’ve got a dipstick, and a chart to hold it against. It goes GRAVY, JUS, POND.",
    ],
  },
  shut: {
    speaker: "Two from Trading Standards",
    lines: [
      "“It wasn’t us that shut it,” they say. “We only came to wring it out.”",
      "They’ve kept some of the gravy in a jar. It’s got a newt in it. The newt’s asked for a straw.",
    ],
  },
  after: {
    speaker: "Two from Trading Standards",
    lines: [
      "“still watery in viscosity.” They’ve got the dipstick out again. It’s come back cleaner.",
      "“It’s had seven years,” they say. One of them’s had two children. They’re both called Bisto.",
    ],
  },
};
export const STANDARDS_CHOICES: { say: string; happens: string }[] = [
  { say: "Give a statement", happens: "“the weakest, most watery gravy I have probably ever encountered.” He does it in voices. It’s nine pages. By page four, they’re holding hands." },
  { say: "Hand over the evidence", happens: "He’s still got some in his cheeks. PFFFFFFFT. “Thank you,” they say. They’d both had their mouths open." },
];

/** He wants some advice, and the only bit that works is gravy. */
export const NO_EDGE_ASKS: Conversation = {
  speaker: "A man with no edge",
  lines: [
    "“I moved here to be edgy. I’ve got the hat. I’ve got the bag. I’m in bed by nine.”",
    "“Look at YOU, though. You look DANGEROUS. What’s your secret?”",
  ],
};
export const EDGE_ADVICE = [
  { say: "“Break the law.”", happens: "He puts a jam jar in the wrong bin. He takes it out again. He washes it. He says sorry to the bin." },
  { say: "“Get a tattoo.”", happens: "He’s got one. It says “MUM”. She chose the font. She was there. She held his coat." },
];
export const FLICK_GRAVY = "Flick gravy at him";
export const HAS_AN_EDGE: Conversation = {
  speaker: "A man with an edge",
  lines: ["He shuts his eyes. SPLAT. “I’m DANGEROUS!” he shouts. “I’m a DANGEROUS MAN!”", "He runs off to show everybody. He runs back. He’s left his umbrella."],
};
export const STILL_HAS_AN_EDGE: Conversation = {
  speaker: "A man with an edge",
  lines: ["“I’ve told everyone it’s blood,” he whispers. There’s a dog licking his jumper.", "“They’ve asked me to leave the choir,” he says. He’s never been so happy."],
};
export type LocalKind = keyof typeof LOCAL_LINES;

export const speakersCorner = (rounds: number): Conversation => ({
  speaker: "Speakers’ Corner",
  lines: [
    "“GRAVY goes on the SIDE! In a SMALL JUG! A roast is not a SWAMP!”",
    "It’s Sir Justin Jugg, who irons his napkins. People are nodding. Lord Gravy goes a colour you only see on beetroot.",
    `There’s a spare milk crate. ${rounds} rounds, and whoever’s got more of the crowd at the end wins. Nobody here has ever been won over by a fact.`,
  ],
});
export const GET_ON_CRATE = "Get on the crate";
/** What Sir Justin shouts, and three things to shout back. The good one is an insult. The bad one agrees with him. */
export const ARGUMENTS: { shout: string; comebacks: Record<Comeback, string> }[] = [
  {
    shout: "“Gravy on the side lets each guest DECIDE!”",
    comebacks: { good: "“Decide WHAT? Whether to be HAPPY?”", weak: "“I decided YEARS ago. It was a Tuesday.”", bad: "“I do struggle with CHOICES.”" },
  },
  {
    shout: "“A Yorkshire pudding should be CRISP!”",
    comebacks: { good: "“It’s a BOWL, Justin! God made it a BOWL!”", weak: "“Mine’s crisp round the EDGES. Like me.”", bad: "“I’ve never been that KEEN on them.”" },
  },
  {
    shout: "“A small jug has ELEGANCE!”",
    comebacks: { good: "“It holds two SPOONFULS! That’s not a jug, it’s an EYE BATH!”", weak: "“I’ve got elegance. It’s in my OTHER tights.”", bad: "“It IS a lovely little jug. Is it John Lewis?”" },
  },
  {
    shout: "“You, sir, have gravy on your TIGHTS!”",
    comebacks: { good: "“That’s not a STAIN! That’s a PACKED LUNCH!”", weak: "“It’s an OLD stain. We’ve been through a lot.”", bad: "“That’s not GRAVY.”" },
  },
  {
    shout: "“Drowned potatoes lose their CRUNCH!”",
    comebacks: { good: "“So did YOU, Justin, in about 1983!”", weak: "“They can SWIM. I’ve checked.”", bad: "“I could just go a SALAD, actually.”" },
  },
  {
    shout: "“In FRANCE, they serve it as a DRIZZLE!”",
    comebacks: { good: "“In France they eat SNAILS! It’s a cry for HELP! They’ve got no GRANULES!”", weak: "“I went to France ONCE. It was shut.”", bad: "“OUI.”" },
  },
  {
    shout: "“I have a DIPLOMA in table manners!”",
    comebacks: { good: "“I’ve got third-degree BURNS off a gravy boat, and I went back for SECONDS!”", weak: "“I’ve got a SWIMMING badge.”", bad: "“Is it too late to APPLY?”" },
  },
  {
    shout: "“No woman wants a man who smells of BEEF!”",
    comebacks: { good: "“Somewhere in SPAIN, there’s a woman who wants NOTHING ELSE!”", weak: "“My future wife’s SPANISH. She doesn’t know yet.”", bad: "“I’ve CRIED about that. In a Harvester.”" },
  },
  {
    shout: "“My grandmother took one THIMBLE of gravy, and lived to a HUNDRED!”",
    comebacks: { good: "“She wasn’t LIVING, Justin! She was WAITING for the REST of it!”", weak: "“That’s QUITE old, to be fair.”", bad: "“Did she leave you the THIMBLE?”" },
  },
  {
    shout: "“One must be able to SEE the PLATE!”",
    comebacks: { good: "“If I want to look at a PLATE, I’ll go to a MUSEUM!”", weak: "“I’ve SEEN a plate. They’re mostly round.”", bad: "“It is a NICE plate.”" },
  },
];
export const debateShout = (shout: string): Conversation => ({ speaker: RIVAL, lines: [shout] });
const REACTIONS: Record<Comeback, string[]> = {
  good: [
    "“OOOOOOH!” A woman takes her coat off and gives it to somebody.",
    "A man drops his sandwich, and leaves it there, out of respect.",
    "“He’s RIGHT, you know!” says somebody’s nan, and she has never said that about anybody.",
    "Somebody whoops. It’s the vicar.",
    "Sir Justin’s eyebrow twitches. EVERYBODY saw it.",
  ],
  weak: [
    "Silence. A pigeon coughs.",
    "One man starts to clap, then turns it into a stretch.",
    "“Was that it?” says a child.",
    "Somebody laughs. They’re on the phone.",
    "A dog tilts its head, then goes to stand with Sir Justin.",
  ],
  bad: [
    "“BOOOO!” Somebody throws a sprout. It’s underdone.",
    "Sir Justin writes that one down, to have it framed.",
    "“Whose side is he ON?” Nobody knows. He doesn’t know.",
    "Somebody’s nan shakes her head. It’s worse than the sprouts.",
    "A mother covers her child’s ears, and then her own.",
  ],
};
const debateCount = (fans: number, listeners: number) => `${fans} for on top, ${listeners - fans} for on the side`;
export const debateReaction = (comeback: Comeback, round: number, fans: number, listeners: number) =>
  `${REACTIONS[comeback][round % REACTIONS[comeback].length]} That’s ${debateCount(fans, listeners)}.`;
export const debateStatus = (round: number, rounds: number, fans: number, listeners: number) => `Round ${round}/${rounds} · ${debateCount(fans, listeners)}`;
export const debateWon = (pay: number): Conversation => ({
  speaker: "Lord Gravy, on a milk crate",
  lines: [
    "“FRIENDS! LONDONERS! LEND ME YOUR JUGS!” They do. He tips the lot over his own head.",
    "Sir Justin tries a drop on a potato. Then another. He has to be led away, sobbing, by his own napkin.",
    `People throw ${money(pay)}. “Marry me!” shouts a woman at the back. Is she Spanish? She’s from Slough. He thanks her for her interest.`,
  ],
});
export const DEBATE_LOST: Conversation = {
  speaker: "Lord Gravy, off a milk crate",
  lines: [
    "The crowd goes with Sir Justin. He’s very gracious about it, which is worse.",
    "Lord Gravy is handed some gravy, on the side, in a small jug. It’s the size of one tear. He checks.",
  ],
};
export const DEBATE_REST: Conversation = {
  speaker: RIVAL,
  lines: ["“I’m resting my voice. Same time next Sunday, and I shall bring a SMALLER jug.”"],
};
export const lampOffer = (price: number, purse: number): Conversation => ({
  speaker: "A man with a broken lamp",
  lines: [
    "“That’s mid-century, that lamp.” Which century? “The middle one.”",
    purse >= price ? `“${money(price)} to you, my lord. It doesn’t work, but neither do half the people round here.”` : `“${money(price)}. What have you got? ${money(purse)}? You can have a look at the plug.”`,
  ],
});
export const LAMP_BOUGHT: Conversation = {
  speaker: "A man with a broken lamp",
  lines: [
    "Lord Gravy hands over the money. The lamp comes apart in his hands. Inside is a note: “HELP, I AM A NORMAL LAMP FROM CROYDON.”",
    "“No refunds,” says the man, and gets out another one exactly the same.",
  ],
};



/** She gets the laughs. He is what she's laughing at. */
export const ANITA_MEETS: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“Well, well. A king. I’ve sat on better thrones in a service station.”",
    "“Anita Basting, darling. And I do, since you ask. Twice on Sundays.”",
    "“Brown hat, brown cape, brown spoon. You’re not a king, you’re a cowpat with ambition.”",
    "“I’m taking you in hand. Don’t look so excited, it’s an expression.”",
  ],
};
export const ANITA_BOA: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“There. My second-best boa. It’s been round some of the finest necks in London, and one or two ankles.”",
    "“Now you’re a gravy stain with somewhere to be. Keith! Doesn’t he look nearly washed?”",
    "“Come back when you’re ready to learn to walk. At the moment you move like a wardrobe being delivered.”",
  ],
};
export const ANITA_STRUT: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“Down Old Compton Street, all the way to the far end, and back to me. Head up. Bum out. Ladle wherever you like.”",
    "“And don’t STOP. Stand still in Soho and you’re a bollard. People will chain things to you.”",
    "“It’s longer than it looks, darling. I say that to all the boys, and this time it’s true.”",
  ],
};
export const ANITA_NO_BOATS: Conversation = {
  speaker: ANITA_NAME,
  lines: ["“Not while you’re holding that. I’ve been caught out by a man with a full jug before.”"],
};
export const ANITA_VERDICTS = {
  stopped: {
    speaker: ANITA_NAME,
    lines: ["“You STOPPED! I’ve had more movement out of a jacket potato. Go and stand over there and think about your hips.”"],
  },
  late: {
    speaker: ANITA_NAME,
    lines: ["“Too SLOW, darling. I’ve had whole marriages quicker than that, and I finished those early as well.”"],
  },
} satisfies Record<string, Conversation>;
export const anitaImpressed = (pay: number): Conversation => ({
  speaker: ANITA_NAME,
  lines: [
    "“OH, he can WALK! There isn’t a dry seat in the street!”",
    "“You’ve got it, darling. I don’t know what it is, but I’d get some cream for it.”",
    `“Here’s ${money(pay)} from my tips. It’s warm. Don’t ask.”`,
  ],
});
/** One at a time, before she offers him an encore. */
const ANITA_LATER = [
  "“My door’s always open, darling. Somebody broke the lock, and I married him.”",
  "“Don’t hug me, you’re damp. Oh, go on then. Ooh. You ARE damp.”",
  "“A Spanish wife? Darling, you proposed to a NANDO’S. That’s PORTUGUESE.”",
  "“Keith wants to know if you’re single. I’ve told him you’re barely a whole one.”",
  "“That was the loudest night since 1987. I know, because I was there, and I was also the noise.”",
];
export const encoreOffer = (timesAsked: number): Conversation => ({
  speaker: ANITA_NAME,
  lines: [ANITA_LATER[timesAsked % ANITA_LATER.length], "“Now, the plug’s warm, the girls are gagging for it and Surrey’s only just nodded off. Shall we go AGAIN?”"],
});
export const ANITA_ON_BOA: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“Where’s my boa? You SOLD it? To a HEN PARTY? It’ll be in a kebab by midnight.”",
    "“I’m not angry, darling. It had fleas. I was wondering when you’d notice.”",
  ],
};
const HENS_NAME = "A hen party";
export const HENS_LOST: Conversation = {
  speaker: HENS_NAME,
  lines: ["“Have you seen Karen? She’s about this tall and she’s been sick in a hat.”", "“Ooh, is that a ladle? Is it REAL? Can I hold it?”"],
};
export const hensOffer = (price: number): Conversation => ({
  speaker: HENS_NAME,
  lines: [
    "“OH MY GOD, that BOA! The bride NEEDS it! She’s only got a sash and a rash!”",
    `“We’ll give you ${money(price)}. It’s the kitty. It was for Karen’s taxi, but we’ve lost Karen.”`,
  ],
});
const ROOFER_NAME = "A man fixing his roof";
export const rooferTalk = ({ yorkies, tilesSold }: { yorkies: number; tilesSold: number }): Conversation => {
  const left = TILES_NEEDED - tilesSold;
  if (left <= 0) {
    return {
      speaker: ROOFER_NAME,
      lines: ["“Roof’s finished! Bone dry. Mind you, when it rains, the whole street gets hungry.”", "“The pigeons have moved in. They’ve asked me to turn the telly down.”"],
    };
  }
  if (yorkies > 0) {
    const sold = Math.min(yorkies, left);
    return {
      speaker: ROOFER_NAME,
      lines: [`“Ooh, lovely. Hard as nails. You can’t get slate like that. I’ll give you ${money(sold * TILE_PRICE)} for ${sold === 1 ? "it" : `the ${sold}`}.”`],
    };
  }
  if (tilesSold > 0) return { speaker: ROOFER_NAME, lines: [`“${left} more and I can take the bucket off my wife.”`, "“There’s three about. Up by Ember Yard, and one at each end of this road. Follow the smoke.”"] };
  return {
    speaker: ROOFER_NAME,
    lines: [
      "“You know what a new roof costs in Soho? I asked for a quote and he sent me a photo of himself laughing.”",
      "“Then a burnt Yorkshire pudding went through my window. Not a mark on it. The window was a write-off. That’s a ROOF TILE, that is.”",
      `“They charge at you, mind. In a straight line, like a bull. Stand behind some spilt gravy, step aside, and give it a wallop while it’s soggy. ${money(TILE_PRICE)} each.”`,
    ],
  };
};
export const HENS_AFTER: Conversation = {
  speaker: HENS_NAME,
  lines: ["“She LOVES the boa. She’s sneezed eleven times and she won’t take it off.”"],
};
export const LOUD_PLAN: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“Right, trousers on. I’m planning ONE LOUD NIGHT. So loud they’ll hear it in Surrey, and I know exactly which houses.”",
    "“The Silence Society have objected already. They objected when I breathed IN, because of what might follow.”",
    "“I need a big voice, a big speaker and two big girls. Round them up, and come back to Mother.”",
  ],
};
type ActWords = { name: string; idle: string; offer: string[]; label: string; joined: string; clue: string };
/** By the id of each of ACTS. */
export const ACT_WORDS: Record<string, ActWords> = {
  "act-voice": {
    name: "A resting actor",
    idle: "“I’m between roles. The last one was cheese and onion.”",
    offer: [
      "“A VOICE, you say? I once said ‘dinner is served’, and a man in Row K got up and WASHED HIS HANDS.”",
      "“I’ve waited nineteen years for somebody to ask me to shout. Where do I stand? NO! I shall FIND my light!”",
    ],
    label: "You’re hired",
    joined: "“I’m warming up. MEE. MAW. MOO. If a dog turns up, that’s normal.”",
    clue: "“The voice is down the bottom of Soho, outside, projecting at a wall.”",
  },
  "act-speaker": {
    name: "Two media people",
    idle: "“We’re not at lunch. We’re ‘in the park, ideating’.”",
    offer: [
      "“A speaker? We’ve got one the size of a wardrobe. It was for a campaign about mindfulness.”",
      "“Take it. We’ll call it an ‘audio activation’, give ourselves an award, and cry in a taxi.”",
    ],
    label: "Borrow it",
    joined: "“We’ve already made the film about how well it went.”",
    clue: "“The speaker’s with the media lot, in Soho Square. Talk slowly and don’t let them make you a logo.”",
  },
  "act-girls": {
    name: "Patti Crackling and Rosie Potato",
    idle: "“Can we help you, love, or did you get lost on the way to a carvery?”",
    offer: [
      "“BACKING singers? Darling, the only thing I’ve ever backed was a Transit, into a vicar.”",
      "“Oh, go on then. But I’m at the front, I’m singing the lead, and Anita’s not to mention my knees.”",
    ],
    label: "Deal",
    joined: "“We’re rehearsing. It’s the same as drinking, but you count to four first.”",
    clue: "“The girls are just along the street. Follow the hairspray.”",
  },
};
export const loudWaiting = (missing: string[]): Conversation => ({
  speaker: ANITA_NAME,
  lines: ["“Is that everyone? It isn’t, is it? I can count, darling. I’ve had husbands who relied on me not to.”", ...missing.map((id) => ACT_WORDS[id].clue)],
});
export const LOUD_READY: Conversation = {
  speaker: ANITA_NAME,
  lines: [
    "“A voice, a speaker and two big girls. I’ve had smaller weddings, and quieter divorces.”",
    "“That Silence lot will come marching with their placards. If one of them reaches my plug, it all goes quieter.”",
    "“So get your ladle out and put gravy on their paperwork. Nobody can file a WET complaint.”",
  ],
};
export const LOUD_LOST: Conversation = {
  speaker: ANITA_NAME,
  lines: ["“They got the plug. I’ve heard louder trifles.”", "“Get your breath back and we’ll go again. I’ve never stopped at one in my life.”"],
};
export const loudWon = (pay: number): Conversation => ({
  speaker: ANITA_NAME,
  lines: [
    "“LISTEN to that! Somebody’s complained from CROYDON!”",
    "“And look who’s at the front! It’s the chairman of the Silence Society, with his high-vis round his head. He’s put in a REQUEST.”",
    `“Here’s ${money(pay)}, darling. You came, you saw, you were sticky.”`,
  ],
});
export const encoreWon = (pay: number): Conversation => ({
  speaker: ANITA_NAME,
  lines: ["“TWICE! At YOUR age! And you only needed the one sit-down!”", `“Here’s ${money(pay)}. It’s less than last time, darling, but so were you.”`],
});
export const loudWay = (found: number, needed: number) => (found < needed ? `Round up Anita’s acts · ${found}/${needed}` : "Go back to Anita");
export const LOUD_GOAL = "Ladle the placards! Keep them off the plug!";
export const loudStatus = (volume: number, left: number) => `Volume ${volume}% · ${Math.ceil(left)}s left`;
export const strutWay = (hasTurned: boolean) => (hasTurned ? "Strut back to Anita" : "Strut to the far end of Old Compton Street");
export const strutStatus = (left: number) => `${Math.ceil(left)}s left · Don’t stop!`;

/** Said by two people who have stopped for a chat: a line, and what comes back. */
export const CHATS: [string, string][] = [
  ["“I’ve started a podcast.”", "“I’m so sorry.”"],
  ["“How was the roast?”", "“It was a carrot and an apology.”"],
  ["“Shall we split a starter?”", "“Shall we split up?”"],
  ["“You look well.”", "“It’s the gravy.”"],
  ["“We must do this again.”", "“We mustn’t.”"],
  ["“Is that man dangerous?”", "“Only to peas.”"],
  ["“I’m thinking of leaving London.”", "“Keep your voice down.”"],
  ["“Red or white?”", "“Yes.”"],
  ["“What’s he king of?”", "“Carbohydrates.”"],
  ["“I’ve gone gluten-free.”", "“Then whose Yorkshires are those?”"],
  ["“Which way’s Camden Lock?”", "“It’s written on the bridge.”"],
  ["“Have you been up the Shard?”", "“In this economy?”"],
  ["“Is this the queue?”", "“It’s London. Everything’s the queue.”"],
  ["“Where are you from?”", "“Zone 3.”"],
  ["“How’s the new flat?”", "“I can touch every wall from the bed.”"],
  ["“Tube or bus?”", "“Lie down and wait for death?”"],
  ["“Are you going south of the river?”", "“I’ve got a family.”"],
  ["“He’s moved to Margate.”", "“They all do in the end.”"],
  ["“Do you know your neighbours?”", "“I know their wifi password.”"],
  ["“Are you a local?”", "“I’ve been here since lunch.”"],
  ["“What’s the zoo like?”", "“Quieter than the Northern line.”"],
  ["“Shall we get the 24?”", "“We’ve just missed three.”"],
];

/** Shown when he comes out of a pub, some Sundays after he went in. */
export const sundaysLater = (sundays: number) =>
  sundays === 1 ? "One Sunday later…" : `${sundays} Sundays later. It was a big roast.`;

export const bikeOffer = (price: number, wallet: number, isRiding: boolean): Conversation => ({
  speaker: "A heap of Lime bikes",
  lines: [
    isRiding
      ? "Lord Gravy, on a Lime bike, looks at some other Lime bikes. He could have a longer go."
      : "Lime bikes have reached London. Nobody has ever seen one parked. They just lie down when they’re tired.",
    wallet < price
      ? `It’s ${money(price)} to unlock one. Lord Gravy hasn’t got ${money(price)}. He gives one a kick and it calls the police.`
      : `It’s ${money(price)} to unlock one. The one that’s already clicking is free, but Lord Gravy has standards.`,
  ],
});
/** In the order of PICNICS. The short one stays on the screen while he walks. */
const PICNIC_WORDS = [
  { place: "the picnic below Parliament Hill", way: "Over the bridge, left at the second crossroads" },
  { place: "the picnic by Dartmouth Park", way: "Right to the top of the High Street, then right" },
];
export const gravyRunOffer = (to: number, fullPay: number, tip: number): Conversation => ({
  speaker: "A cook in a panic",
  lines: [
    "“There’s a picnic out there with a full roast and NO GRAVY. They’re eating it dry. There are children watching.”",
    `“Take this to ${PICNIC_WORDS[to].place}. ${money(fullPay)} if it gets there full, and ${money(tip)} on top if it’s hot.”`,
    "“I filled it right to the top, so go slowly. If you run, you’ll be delivering a smell.”",
  ],
});
export const GRAVY_RUN_NAG: Conversation = {
  speaker: "A cook in a panic",
  lines: ["“Why are you still HERE? It’s getting a skin!”"],
};
export const picnicWaiting = (isWrongPicnic: boolean): Conversation => ({
  speaker: "A dry picnic",
  lines: [
    isWrongPicnic
      ? "“Is that for us? It isn’t, is it. Go on, walk it past us. Slowly. You monster.”"
      : "“We’ve got beef, we’ve got potatoes, we’ve got no gravy. I’ve been chewing this bit since noon.”",
  ],
});
export const gravyDelivered = (gravy: number, isHot: boolean, pay: number): Conversation => {
  const verdict =
    gravy > 95
      ? "“It’s FULL. It’s actually full. Nobody touch him, he’s a miracle.”"
      : gravy > 60
        ? "“Some of it’s on your shoes, but that’s most of a gravy boat. We’ll take it.”"
        : gravy > 25
          ? "“Where’s the rest? Actually, don’t tell me. I can see it. It goes all the way back down the road.”"
          : "“That’s not a gravy boat. That’s a boat with a stain.”";
  return {
    speaker: "A much wetter picnic",
    lines: [
      verdict,
      `“${isHot ? "And it’s still hot!" : "It’s stone cold, mind."}” Lord Gravy gets ${pay > 0 ? money(pay) : "a hard stare"}.`,
    ],
  };
};
export const GRAVY_ALL_GONE: Conversation = {
  speaker: "An empty gravy boat",
  lines: ["It’s all gone. Lord Gravy licks the boat, looks round to see who’s watching, and licks it again."],
};
export const gravyRunWay = (to: number) => PICNIC_WORDS[to].way;
export const gravyRunStatus = (gravy: number, wobble: number, hotFor: number) => {
  const wobbling = wobble > 1 ? "SPILLING!" : wobble > TOO_WOBBLY ? "Very wobbly" : wobble > 0.3 ? "Wobbly" : "Steady";
  return `Gravy ${Math.ceil(gravy)}% · ${wobbling} · ${hotFor > 0 ? `Hot for ${Math.ceil(hotFor)}s` : "Gone cold"}`;
};

export const BIKE_UNLOCKED = ["Bing bong. Pavement’s that way.", "Unlocked! One brake works.", "Clack clack clack clack clack."];

export const PASSPORT_EMPTY = "Not eaten yet";
/** What the front of the passport says about him. */
export const passportRank = (stamped: number, total: number) => {
  if (stamped === 0) return "No stamps. Border control has some questions about the ladle.";
  if (stamped === total) return "FULL. Every roast in Camden and half of Soho. His belt has asked for asylum.";
  if (stamped >= total / 2) return "Frequent Fryer. Gets waved through the good queue at the gravy counter.";
  return "Occasional diner. Purpose of visit: potatoes. Anything to declare: crackling.";
};

/** What it says in each Tube station. The board is in tube-board.ts. */
export const TUBE_WORDS = {
  notes: {
    "camden-town": "Northern line: severe delays, because it is Sunday. It is always Sunday.",
    "kentish-town": "Two sorts of train stop here, and they don’t talk to each other. It’s been like that since the divorce.",
    "warren-street": "It’s between two better stations. Everybody here is on their way to a different one. Lord Gravy feels at home.",
    "oxford-circus": "There are eight exits. Whichever one he picks, he wanted the other one.",
    "notting-hill-gate": "Everybody getting off here is looking for a blue door. Everybody getting on has met the man behind it.",
    "st-pancras": "Six lines and four miles of corridor. The signs all point to each other.",
    "baker-street": "There’s a busker who only knows one song. It’s the one with the saxophone. He hasn’t got a saxophone. He’s doing it with his mouth.",
    harrow: "Trains to London: some. The man on the barrier says “London” like it’s a rash.",
  } satisfies Record<StationId, string>,
  notOpen: "He hasn’t had a roast there yet. He’ll have to walk, like a peasant, and eat, like a lord.",
  way: ({ lines, change }: Trip) => (change ? `${lines[0]} line, then the ${lines[1]} line from ${change}` : `${lines[0]} line, straight there`),
  go: (fare: number) => (fare === 0 ? "Get on (for nothing)" : `Get on (${money(fare)})`),
  fare: (fare: number, purse: number) =>
    fare === 0
      ? `He’s got ${money(purse)}, and it’s £2. The man on the barrier looks at the tights. He opens the gate. “Just go,” he says.`
      : purse >= fare
      ? `It’s ${money(fare)} to go anywhere. He’s got ${money(purse)}.`
      : `It’s ${money(fare)} to go anywhere. He’s got ${money(purse)}, and the barrier can smell it. He’ll have to walk.`,
};

/** In order, in every station, for ever. Read out loud as well, if the sound is on. */
export const ANNOUNCEMENTS = [
  "If you see something that doesn’t look right, speak to a member of staff. See it. Say it. Sorted.",
  "If you see a man in a crown with a ladle, that’s just Sunday. See it. Say it. Sorted.",
  "If you see a carrot that’s still crunchy, text the British Transport Police. See it. Say it. Sorted.",
  "If you’re sick of this announcement, tell a member of staff. He’s sick of it too. See it. Say it. Sorted.",
  "This is a reminder of the last reminder. See it. Say it. Sorted.",
  "See it. Say it. Sorted. See it. Say it. Sorted. Sorry. I sat on the button.",
  "If you see cauliflower cheese for nine pounds, run. See it. Say it. Sorted.",
  "Nobody has ever sorted anything. I’ve only got the one tape. See it. Say it. Sorted.",
];

/** Before he has had a roast in the area. */
export const stationShut = (name: string, isBusy: boolean): Conversation => ({
  speaker: `${name} station`,
  lines: [
    "“Sorry, sir. Nobody gets on here until they’ve had a roast round here. It’s in the small print.”",
    "The small print is in gravy. Lord Gravy checks it with his tongue. It’s legally binding.",
    isBusy
      ? "“We do need somebody on the escalators, mind. You’ve got the voice for it. And the ladle.”"
      : "“And no, there’s no job going. We’ve had nine people through today, and one of those was a pigeon.”",
  ],
});

export const ASK_FOR_JOB = "Ask about the job";
export const escalatorOffer = (pay: number, mostTuts: number): Conversation => ({
  speaker: "A job on the escalator",
  lines: [
    "“Stand on the right, walk on the left. It’s the only rule London’s got. Tourists think it’s a rumour.”",
    `Get close to anybody standing on the left and use the ladle. It’s ${money(pay)} for each one. Don’t do it to anybody who’s already on the right, or they’ll panic.`,
    `“Watch out for commuters coming up the left. If they get stuck behind anybody, YOU included, they’ll tut. ${mostTuts} tuts and you’re sacked, on half pay.”`,
    "“And you’ll hear the announcement. See it, say it, sorted. You can’t turn it off. Brian tried. We don’t have Brian any more.”",
  ],
});
export const escalatorStatus = (left: number, earned: number, tuts: number, mostTuts: number) =>
  `${Math.ceil(left)}s left · Earned ${money(earned)} · Tuts ${tuts}/${mostTuts}`;
export const ESCALATOR_REST: Conversation = {
  speaker: "A job on the escalator",
  lines: ["“Once a week, that’s the rule. Any more and you start talking like the announcements.”", "“Come back next Sunday. See it. Say it. Go home.”"],
};
export const escalatorSacked = (earned: number): Conversation => ({
  speaker: "Sacked",
  lines: [
    "Three tuts. In London that’s basically a riot. “See it. Say it. SACKED.”",
    `${earned > 0 ? `He gets half his pay, which is ${money(earned)}.` : "Half of nothing is nothing. They made him sign for it."} “Try again next week. Try HARDER.”`,
  ],
});
export const escalatorDone = (earned: number, wasGood: boolean, announced: number): Conversation => ({
  speaker: "Clocking off",
  lines: [
    earned > 0 ? `Lord Gravy earned ${money(earned)}.` : "Lord Gravy earned nothing. He mostly went up.",
    wasGood
      ? "For one shining moment, everybody stood on the right. A commuter nearly smiled. She’s been sent home to rest."
      : "There’s now a queue on the left going all the way back to Heathrow. Several of them have started families.",
    `He heard “See it. Say it. Sorted.” ${announced} times. Tonight he’ll whisper it to a parsnip.`,
  ],
});

const CHANGES: Record<string, string> = {
  "Warren Street": "He changes at Warren Street, which turns out to be one long corridor with a rumour of a train at the end.",
  "Oxford Circus": "He changes at Oxford Circus, along with everybody else in the world. He’s carried to the right platform by the crowd. He never touched the floor.",
  "Tottenham Court Road": "He changes at Tottenham Court Road. It’s a five-minute walk, and it’s uphill in both directions.",
  "King’s Cross St Pancras": "He changes at King’s Cross St Pancras. He follows a sign that says “This way”. He passes it twice more.",
  "Baker Street": "He changes at Baker Street, where everybody’s dressed as Sherlock Holmes. None of them can find the platform.",
};
/** One for each trip, in order, so that he never gets the same one twice running. */
export const MISHAPS = [
  "A woman says “perdón” and squeezes past. By the next stop, Lord Gravy has picked a church.",
  "He stands on the left of the escalator. There’s a queue behind him all the way to Stockwell.",
  "An egg sandwich gets on. Nobody is holding it.",
  "The train stops in a tunnel. “We’ll be moving shortly,” says the driver, like a man who has said it before, at funerals.",
  "He smiles at somebody. The whole carriage gets off.",
  "“MIND THE GAP.” Lord Gravy minds it for ten minutes. Nobody comes to take over.",
  "He sits down, and the seat’s still warm. He and the last bottom will never meet, but they’ll always have this.",
  "A busker plays Wonderwall. Lord Gravy gives him a roast potato to stop. Now he’s playing it with the potato.",
  "“See it. Say it. Sorted.” Lord Gravy sees it. He says it. A woman moves seats. Sorted.",
  "“See it. Say it. Sorted.” A toddler joins in. Then his mum. By the next stop it’s in harmony.",
  "“Please move down inside the carriage.” A man with a double bass has never heard anything so rude.",
];
/** The announcer job, outside King's Cross. */
export const announcerOffer = (pay: number, shifts: number, platforms: number): Conversation => ({
  speaker: "An unattended microphone",
  lines: [
    shifts === 0
      ? "“Oi. You with the crown. You’ve got a voice like a bin lorry. Hold this. I’m going for a pasty.”"
      : `“You again! I’m having two pasties this time. It’s busier than last week, mind. There’s ${platforms} platforms on.”`,
    `Commuters shout where they’re going. Lord Gravy shouts the platform. It’s ${money(pay)} for everybody he sends the right way.`,
    "“The board changes its mind, so shout what it says NOW. Get it wrong and they end up in Peterborough. They come back different.”",
  ],
});
export const ANNOUNCER_REST: Conversation = {
  speaker: "An unattended microphone",
  lines: ["He’s got no voice left. He taps it. He breathes on it a bit. Eleven people run for a train.", "He can have another go next Sunday."],
};
const inPeterborough = (sentWrong: number) => {
  if (sentWrong === 0) return "Nobody at all went to Peterborough. Peterborough’s been on the phone. It had put a buffet out.";
  if (sentWrong === 1) return "Alan’s in Peterborough. He only wanted a wee.";
  return `There are ${sentWrong} more people in Peterborough. They’ve elected Alan.`;
};
export const announcerDone = (earned: number, wasGood: boolean, sentWrong: number, missed: number): Conversation => ({
  speaker: "Back from the pasty",
  lines: [
    earned > 0 ? `Lord Gravy earned ${money(earned)}.` : "Lord Gravy earned nothing. He’d been holding the pasty man’s torch.",
    inPeterborough(sentWrong),
    wasGood && missed < 3
      ? "“They’re all on the right trains,” says the pasty man. He’s gone white. “They’ll EXPECT it now.”"
      : "“That’s about what we normally do,” says the pasty man. There’s pastry on the timetable.",
  ],
});
/** What the board, the microphone and the queue say. */
export const ANNOUNCER = {
  status: (left: number, earned: number) => `${Math.ceil(left)}s left · Earned ${money(earned)}`,
  platform: (number: number) => `Platform ${number}`,
  shouts: [
    (place: string) => `“${place.toUpperCase()}! Where’s ${place.toUpperCase()}?”`,
    (place: string) => `“${place}, mate? My mum’s cooking!”`,
    (place: string) => `“Is it ${place}? I’ve got a CAKE!”`,
    (place: string) => `“${place}! I’ve been here since TUESDAY!”`,
    (place: string) => `“${place}, please. I need a wee, and I’m saving it.”`,
  ],
  glare: "The whole station is looking at him.",
  results: {
    right: ["Right! They’re running!", "Right! They’ve left a shoe!", "Right! Somebody kissed him. On the ladle."],
    wrong: ["Wrong. That’s the Peterborough train.", "Wrong. Enjoy Peterborough, Alan.", "Wrong. Peterborough. AGAIN."],
    missed: ["Gone. They’re waving at the back of a train.", "Missed it. They’ve lain down.", "Too slow. The cake’s been sat on."],
    changed: ["The board’s changed its mind.", "Hang on. The board’s moved.", "The board does that. Nobody knows why."],
  },
};

const STRAIGHT_THERE: Record<Trip["lines"][number], string> = {
  Central: "Straight there on the Central line, which is kept at 180 degrees, or 160 with a fan. He comes out crispy on the outside.",
  Northern: "Straight there on the Northern line. It splits in two, joins up, and splits again, like a couple he knows in Morden.",
  Bakerloo: "Straight there on the Bakerloo line. It’s brown, it’s warm and it’s older than his nan. It’s the closest thing to gravy on the whole map.",
  Victoria: "Straight there on the Victoria line. It screams the whole way. So does he, to be polite.",
  Metropolitan: "Straight there on the Metropolitan line, with his top half out of the roof. He’s got a pigeon in his teeth, and half of Neasden in his beard.",
  Circle: "Straight there on the Circle line, which isn’t a circle. He’s been round twice to check.",
};
/** What goes past on the way to Harrow, in the order of SIGHTS in ride.ts. One for each way. */
export const RIDE_SIGHTS: { out: string; back: string }[] = [
  { out: "There’s no room inside. He’s found some on top.", back: "Baker Street! He waves at everybody. Everybody looks at their phone." },
  { out: "TUNNEL! He ducks. He’s kept the crown. He’s lost a parsnip.", back: "TUNNEL! He saw it coming this time. It still got the parsnip." },
  { out: "Wembley! He’s singing. Nobody else is.", back: "Wembley! It’s still nil-nil." },
  { out: "Somebody’s doing a barbecue. He’s got a burger. They haven’t.", back: "He gives the burger back. It’s been licked." },
];
export const RIDE_STATUS = { out: "The Metropolitan line to Harrow-on-the-Hill", back: "The Metropolitan line, back to London", skip: "Skip" };
export const tubeJourney = ({ to, lines, change }: Trip, trips: number): Conversation => ({
  speaker: `The Tube to ${to.name}`,
  lines: [
    change ? CHANGES[change] : STRAIGHT_THERE[lines[0]],
    MISHAPS[trips % MISHAPS.length],
  ],
});

/** He's a lettings agent. The detective's got a different spelling and a better lawyer. */
export const detectiveWords = (lastRoast: string | null): Conversation => ({
  speaker: "Sherlock Homes",
  lines: lastRoast
    ? [
        `“You’ve been to ${lastRoast}.” Lord Gravy gasps. “How did you KNOW?” “It’s down your tights.”`,
        "“You live alone, you’ve never owned an iron, and that’s a parsnip.” “AMAZING!” “I’ve also got a studio flat. The bath’s in the oven. Two grand a month.”",
      ]
    : [
        "“You haven’t had a roast yet.” Lord Gravy gasps. “How did you KNOW?” “You’re licking my window.”",
        "“It’s elementary. So’s this flat: no roof, no floor, great transport links. Two grand a month.”",
      ],
});

/** A different one each time, whichever box he goes in. */
export const PHONE_BOX_WORDS: string[][] = [
  ["It smells of chips, wee and 1996.", "He picks up the phone. No dialling tone. Just a man, breathing. It’s him. He’s got it the wrong way round."],
  ["There’s a card stuck to the glass. “BUSTY YORKSHIRES. Hot, golden and rising. Ring Brenda.”", "He rings Brenda. She does a lovely batter. It’s 200 degrees, and don’t open the door."],
  ["“STRICT DINNER LADY. You WILL finish your sprouts.”", "Somebody’s torn all the numbers off. There were forty of them."],
  ["He rings his mother, and reverses the charges.", "“Have you got a job yet?” He does the beeps with his mouth, and hangs up."],
  ["Two tourists are in here, taking a photo of the phone.", "He asks if they’re going to use it. “Use it for WHAT?” they say."],
  ["It’s a tiny library now. It’s got one book: Fifty Shades of Gravy.", "Page 50’s stuck to page 51. It IS gravy. He’s checked."],
  ["There’s a pair of blue tights and a phone number on the floor. Somebody got changed in here in a hurry.", "They’re his size. He leaves them. He takes them. He leaves them."],
  ["The phone’s ringing! He answers it. “Is that the pizza place?” “No.” “Can I have a large pepperoni?”", "“It’s a PHONE BOX.” “Fine. Medium.”"],
];

/** Mystery shopping at London Business School. The rules are in mission.ts. */
const THE_VOICE = "A voice on the phone";
export const PEN_COLOURS = ["pink", "yellow", "green"];
/** What's on the gym wall. He'll be asked. */
export const GYM_POSTERS = [
  { name: "A kitten on a branch", line: "It’s a kitten, hanging off a branch. “HANG IN THERE.” He’d have fetched a ladder. He wouldn’t have stopped for a photo." },
  { name: "A man lifting a car", line: "It’s a man, lifting a car. “BELIEVE.” He’ll never get it home like that." },
  { name: "A rowing team", line: "It’s eight people in a boat. “TEAMWORK.” They’re all facing backwards. No wonder they need each other." },
];
export const missionCall = (expenses: number): Conversation => ({
  speaker: THE_VOICE,
  lines: [
    "He picks it up. “We saw you eat that roast,” says a voice. “You’ve got an eye for detail. And some of it’s still in your eye.”",
    "“It’s a mystery shop, at London Business School. You go in, you act like a student, and you tell us what you saw.”",
    `There’s a disguise under the shelf, and ${money(expenses)} for expenses. Lord Gravy looks both ways. It’s finally happened. It’s MI5.`,
  ],
});
export const ACCEPT_MISSION = "Accept the mission";
export const missionBrief = (colour: number): Conversation => ({
  speaker: THE_VOICE,
  lines: [
    `“Ask about joining the gym. Buy a sandwich, a notepad and a ${PEN_COLOURS[colour].toUpperCase()} highlighter from the shop. Then have the roast in the canteen.”`,
    "“And NOTICE things. We’ll ask you questions afterwards. The more you get right, the more we pay.”",
    "“Get the Tube to Baker Street, or walk there through Regent’s Park from Camden. Then ring us from any phone box.”",
    "He puts on the hoodie, the backpack and a traffic cone. The crown stays on. “Nobody will ever know,” he says, to a pigeon.",
  ],
});
export const missionReminder = (colour: number): Conversation => ({
  speaker: THE_VOICE,
  lines: [
    `“London Business School, on Baker Street. The gym, then the shop, then the roast. And it’s a ${PEN_COLOURS[colour].toUpperCase()} highlighter.”`,
    "“Is this line secure?” he says. “It’s a phone box, Gravy. There’s a man outside waiting to use it.”",
  ],
});
export const missionWay = (stage: Stage) =>
  ({
    gym: "Undercover · Ask about the gym at London Business School, Baker Street",
    shop: "Undercover · Buy what’s on the list from the school shop",
    canteen: "Undercover · Have the roast in the school canteen",
    report: "Undercover · Report back from any phone box",
    done: "",
  })[stage];
export const PHONE_RINGING = "Answer the ringing phone box";

export const schoolShut = (hasBeen: boolean): Conversation => ({
  speaker: "London Business School",
  lines: hasBeen
    ? ["He’s been in once, and he got out. He isn’t pushing his luck.", "Also, he can still taste it."]
    : ["“You cannot get access to the canteen unless you are a student or teacher.” He’s a lord. It’s the wrong sort of useless."],
});

export const GYM_DESK: Conversation = {
  speaker: "The gym desk",
  lines: ["Lord Gravy leans on the desk, like a student. The desk’s got wheels. They set off together.", "He comes back. He’s got to ask about joining. What would a student say?"],
};
export const GYM_AGAIN = "One more question, so it looks natural.";
/** Nobody rumbles him, whatever he asks. Nobody rumbled James. */
export const GYM_QUESTIONS = [
  { ask: "“How much is it to join?”", answer: "He’s handed a price list. He reads it, nods, and sits down on the floor for a bit." },
  { ask: "“Where do you keep the gravy?”", answer: "He’s shown the water fountain. He looks at it with real pity." },
  { ask: "“Hello, I am a student.”", answer: "It isn’t a question. Nobody minds. He’s given a leaflet. He says it again, to the leaflet." },
];
export const GYM_DONE: Conversation = {
  speaker: "Mission going well",
  lines: ["Nobody’s mentioned the crown. Nobody’s mentioned the cone. He’s basically invisible.", "He can have a look round first. When he’s seen enough, the shop’s next door."],
};
export const GYM_LEAFLETS: Conversation = { speaker: "The gym desk", lines: ["He’s already asked. He’s got eleven leaflets. The shop’s next door."] };

export const SHOP_LIST: Conversation = {
  speaker: "The till",
  lines: ["A sandwich. A notepad. And a highlighter. He didn’t write down the colour. He hadn’t got a notepad.", "Which highlighter?"],
};
export const shopSkint = (total: number): Conversation => ({
  speaker: "The till",
  lines: [`It’s ${money(total)}. He hasn’t got ${money(total)}. He’s spent his expenses, like an MP.`, "The Enterprise, up in Camden, pays him to collect glasses."],
});
export const shopDone = (colour: number, total: number): Conversation => ({
  speaker: "A receipt",
  lines: [
    `One sandwich, one notepad, one ${PEN_COLOURS[colour]} highlighter. Total: ${money(total)}. He puts the receipt somewhere safe. It’s in the sandwich.`,
    "“Thank you, fellow shopper,” he says, and winks with both eyes. The canteen’s next door.",
  ],
});
export const SHOP_AGAIN: Conversation = { speaker: "The till", lines: ["He’s got everything on the list. The canteen’s next door. He can smell it from here. It isn’t good news."] };
/** If he wanders ahead of the job. */
export const SHOP_TOO_SOON: Conversation = { speaker: "The till", lines: ["He’s meant to ask about the gym first. It’s back through the doorway, on the left. He buys nothing, suspiciously."] };
export const canteenTooSoon = (stage: Stage): Conversation => ({
  speaker: "The canteen",
  lines: [
    stage === "gym" ? "He’s meant to ask about the gym first, and then go to the shop. They’re back the way he came." : "He’s meant to go to the shop first. It’s back through the doorway, on the left.",
    "A real student wouldn’t have a roast without a highlighter.",
  ],
});
export const TUB_BOUGHT = ["He’s cracked. He’s put it down as “stationery”.", "Bought it. It’s for the notepad.", "It’s in the backpack. It’s already leaking."];
export const TUB_RESISTED = "He’s already bought one. This one’s its sister. He’s got to walk away.";

export const CANTEEN_MENU: Conversation = {
  speaker: "The canteen",
  lines: ["Salad, make your own pizza, lasagna, or the Sunday Rollover. What’ll it be?"],
};
export const NOT_THE_ROAST = [
  { order: "Salad", refusal: "He says “salad” out loud, to see how it feels. It feels like a Tuesday. “There was only one real choice.”" },
  { order: "Make your own pizza", refusal: "He’s come OUT for dinner. If he wanted to make his own, he’d have a kitchen. “There was only one real choice.”" },
  { order: "Lasagna", refusal: "It’s a roast dinner that’s been sat on. He’s tempted. “There was only one real choice.”" },
];
export const SUNDAY_ROLLOVER = "The Sunday Rollover";

export const REPORT_START = "“Go ahead, Gravy. What did you see?” He clears his throat. He sees himself in the glass. He looks fantastic.";
export const REPORT_QUESTIONS = [
  { ask: "“What was on the poster in the gym?”", options: GYM_POSTERS.map(({ name }) => name) },
  { ask: "“How much did you spend in the shop?” The receipt’s in the sandwich. He’s eaten the sandwich.", options: RECEIPTS.map(money) },
  { ask: "“And what was hidden at the top of the roast?”", options: ["Some extra beef", "A salad", "A second Yorkshire"] },
  { ask: "“Last one. The Yorkshire pudding. Which way was it facing?”", options: ["The right way up", "On its side", "Upside down"] },
];
export const reportDone = (right: number, outOf: number, paid: number, hasRightPen: boolean): Conversation => ({
  speaker: `${right} out of ${outOf}`,
  lines: [
    hasRightPen ? "“And it was the right highlighter. Lovely.”" : "“And that was the wrong highlighter, Gravy.”",
    right === outOf
      ? `“That’s everything. That’s UNCANNY.” ${money(paid)} drops out of the coin slot. “I noticed it all,” he says. “I can’t STOP noticing it. Mainly the salt.”`
      : right === 0
        ? "“Were you even THERE?” Nothing drops out of the coin slot. He checks it with his finger. His finger’s stuck."
        : `“Not bad, for a man with a cone.” ${money(paid)} drops out of the coin slot, one coin at a time.`,
    "He takes off the disguise. It’s him! It was him all along! The pigeon’s speechless.",
  ],
});

export const QUIPS = {
  ringing: ["RING RING! It’s that phone box!", "That phone’s RINGING! Somebody get it!", "RING RING! It’s for him. He can just tell."],
  licked: ["LICKED! Right across the crown!", "SLURP. It’s had the gravy off his ear.", "He’s been kissed by worse. Not by much.", "It tastes the crown. It pulls a face."],
  copied: ["The gorilla’s copying him. He’s better at it.", "The gorilla does it back. With more wrist.", "Ten out of ten, from a gorilla.", "The gorilla’s shaking his head."],
  potatoLoose: ["A ROAST POTATO! It’s getting AWAY!", "Loose roastie! AFTER IT!", "“Come BACK! I LOVE you!”", "There’s a potato making a break for Soho!"],
  potatoCaught: ["GOT it! Crispy. Slightly bitten. Bit of road on it.", "Caught it! In his MOUTH!", "Got it. Five-second rule. It’s been eleven.", "He’s eaten it. He didn’t even slow down."],
  potatoStolen: ["A pigeon’s had it! In front of EVERYONE!", "Gone. Taken by a pigeon. He’s on his knees.", "“That was MINE, you feathered GIT!”", "The pigeon’s got the potato. It’s showing the others."],
  catSwipe: ["SWIPE! It went for his CROWN!", "That cat MOVED! Nobody believes him!", "A giant bronze cat’s just slapped him.", "“Nice kitty. NICE ki— OW!”"],
  behindYou: ["“BEHIND YOU!”", "“ON YOUR LEFT! No, LEFT!”", "“KEEP IN!”", "“I’m on a PB! MOVE!”", "“TOWPATH’S FOR RUNNING!”"],
  shoved: ["Elbowed in the giblets.", "“You’ve cost me FOUR SECONDS!”", "Shoved, by a man in tights. It should be the other way round.", "“SOME of us are doing this for CHARITY!”"],
  splash: ["SPLASH! He’s in with the ducks.", "SPLOSH! Watery. No body. Needs granules.", "He’s in the canal! He’s found a bike! It’s ruined!", "SPLASH! A duck’s asked him to keep it down."],
  watchPaused: ["“You’ve PAUSED my WATCH!”", "“I’ll have to do the whole LAP again!”", "“That’s going on my running app! ONE STAR!”", "“My heart rate was PERFECT!”"],
  crownPinched: ["A pigeon’s got his CROWN!", "“OI! That’s HEREDITARY!”", "Swooped! He feels naked from the eyebrows up.", "“Unhand that crown! Unfoot it!”"],
  crownHopped: ["It’s hopped off. It’s LOVING this.", "“Here, pigeon. Nice pigeon. You THIEF.”", "It looks him dead in the eye, and leaves.", "“Do you know who I AM?” It does. That’s why."],
  crownBack: ["GOT it! Smells of pigeon. So does he now.", "His crown! Only slightly pooed in.", "“And let that be a LESSON!” The pigeon learns nothing.", "Crown back on. Back to front. Nobody tells him."],
  crownDropped: ["The pigeon’s bored. It drops it on his head. CLONK.", "“Too heavy, was it? AMATEUR.”", "Returned, with a deposit in it."],
  marathon: ["A MARATHON! Coming the wrong way! Or he is.", "“Excuse me. EXCUSE me. There’s hundreds of you.”", "A marathon. On a Sunday. Without even stopping for lunch.", "Here come the runners, all in aid of something."],
  marathonJostle: ["“Jelly baby?” He takes six.", "Handed a paper cup. It’s water. He’s disgusted.", "“You’re going the WRONG WAY!” “So’s your FACE!”", "Somebody’s bib says DAVE. Dave’s crying."],
  marathonPotato: ["A man dressed as a roast potato. Last. Lord Gravy salutes.", "“Is it much further?” It’s twenty-three miles.", "He licks the potato man. “Oi! CHARITY!”", "“Crispy on the outside,” says the potato. “Dying within.”"],
  yorkieCharge: ["It’s seen him. It’s SMOKING.", "It’s pawing the ground. It hasn’t got paws.", "“Nice pudding. GOOD pudding.”", "Here it comes! MOVE!"],
  yorkieClonk: ["CLONK. That’s bent the ladle.", "CLONK. It didn’t feel a thing. He did.", "Too hard! It needs GRAVY.", "Like hitting a manhole cover. Get it in some gravy!"],
  yorkieSoggy: ["It’s gone SOGGY! Hit it!", "Straight in the gravy! Now, while it’s soft!"],
  yorkieFlattened: ["FLATTENED! He’s put it in his pocket. It’s ruined the pocket.", "SPLAT. Still better than Aunt Bessie’s.", "Got it! That’d make a lovely roof tile.", "Down it goes. The pigeons have been informed."],
  scattered: ["The pigeons think he’s common.", "“COO.” That was personal.", "One of them’s got his chip. He didn’t have a chip.", "“Fly, my beauties!” They were going anyway.", "A feather in the gravy. He’s had worse."],
  told: ["“SEE it! SAY it! SHIFT IT!”", "“The RIGHT! Your OTHER right!”", "“Shift over, you’re not a STATUE!”", "“Sorry! In our country we have MANNERS!”", "BONK. Another one saved.", "“Is this the queue for Harry Potter?”"],
  confused: ["“But I WAS on the right!”", "“Left? LEFT? You people are IMPOSSIBLE!”", "They were fine where they were. They aren’t now."],
  stubborn: ["“I’m ALWAYS on the right.”", "Bonk. Nothing. It’s like ladling a wardrobe.", "“Back home, the escalator moves for ME.”", "The hat’s taken the impact. There was nothing underneath."],
  squeezed: ["They’ve gone round him. He thinks he won.", "“He’s not worth it, Susan.”"],
  tut: ["TUT.", "“Some of us have got JOBS!”", "“Oh, for GOD’S sake!”", "A sigh. A really long one."],
  barged: ["He’s standing on the LEFT! Lord Gravy! HIM!", "“Practise what you PREACH, gravy man!”", "Barged. He’s become what he hates."],
  noTubeWithGravy: ["Not on the Tube with that. Think of the seats."],
  noPubsMidStrut: ["“A PUB? You’re mid-STRUT!”", "“Eyes FRONT, gravy boy! Dinner’s AFTER!”"],
  stamped: ["STAMPED! Straight in the passport.", "THUNK. Another one for the passport.", "Passport stamped. There’s gravy on it."],
  squatDeal: ["“The lentils are SAVED!”", "Deal done. Everybody votes to clap.", "“It’s so THICK! Moss, get a spoon!”"],
  beep: ["BEEP BEEP!", "HOOOONK!", "“Get out the ROAD, you gravy-soaked pillock!”", "“Is that crown a HELMET? No? MOVE!”"],
  bell: ["DING DING!", "“ON YOUR RIGHT! No, MY right!”", "“Coming THROUGH!”", "DING! DING DING DING!"],
  chant: ["“FOR THE MANY, NOT THE PEAS!”", "“OHHH, JEREMY CORNCOBYN!”", "“OHHH, JEREMY…” Somebody’s come in early.", "PARP. PARP. “OHHH, JEREMY CORNCOBYN!”", "“WHAT DO WE WANT?” “MARROWS!” “WHEN DO WE WANT THEM?” “AUGUST!”"],
  resolution: ["“NEW YEAR, NEW ME! MOVE!”", "“DAY THREE! I’ve never felt so SICK!”", "“I’ve got an APP! It says you’re in the WAY!”", "“COUCH TO 5K! I want the COUCH!”", "“Can’t stop! If I stop, I’ll STOP!”"],
  glare: ["Eye to eye. Nobody blinks. Somebody’s watch beeps.", "They’re STARING at each other. It’s like the pub, with Lycra.", "“Did you just TOUCH my BUMBAG?”", "“Go on, then.” “No, YOU go on, then.”"],
  towpathHit: ["“This is a CYCLE SUPERHIGHWAY!”", "“You’ve ruined my SEGMENT!”", "“I DINGED! What more do you WANT?”", "“These shorts cost two hundred POUNDS!”"],
  sunk: ["SPLASH! He’s still pedalling.", "SPLASH! “My PADDED SHORTS! They’re FILLING UP!”", "In he goes. A duck’s got his helmet.", "SPLOSH! Ding. Ding. Blub."],
  cyclistHit: ["“You were in the PAVEMENT LANE!”", "“I’m saving the PLANET, mate!”", "“Watch where I’m GOING!”", "“That’s going on my YouTube!”"],
  runOver: ["“Mind my BUMPER!”", "“I’ve got a dashcam, you know!”", "“There’s a CROSSING, you muppet!”"],
  peaRunOver: ["A car got it. Cheers, driver.", "Pea on the road. Pea in the road.", "Mushy peas, no ladle needed."],
  tanker: ["A GRAVY TANKER. An actual GRAVY TANKER.", "Six thousand litres of gravy. Lord Gravy weeps."],
  gravyBump: ["Mind the GRAVY!", "“You’ve got some on my shoes.”", "That’ll stain.", "“Is this beef or chicken?”"],
  gravied: ["“That was the ONLY COPY!”", "“It’s all over the SIGNATURES!”", "“I shall be writing to SURREY!”", "“You can’t appeal in GRAVY!”"],
  turnedDown: ["Click. They’ve turned it DOWN!", "“There. THAT’S better.”"],
  boaSold: ["Sold! His neck feels naked.", "Sold. One careful lady owner, and Anita."],
  turned: ["“And TURN! Ooh, he’s got HIPS!”", "“TURN! Mind that cape, it’s got MOMENTUM!”"],
  shushed: ["“SHHHH! There’s a FORM for that!”", "“Forty-three decibels! I’m WRITING TO SOMEBODY!”", "“Is that a PERCUSSION INSTRUMENT, sir?”"],
  noPubsWithGravy: ["Not with a full gravy boat."],
  bikeDumped: ["Time’s up. He leaves it across a doorway.", "Ride over. Straight in the middle of the pavement.", "He parks it on its side, like a professional."],
  peaSquashed: ["Mushy.", "Not on my plate.", "Pea off.", "Give peas no chance.", "Splat.", "See it. Say it. Splatted."],
  peasEaten: ["Some went in his mouth. Energy up. Dignity down.", "Mushy peas count as food. Energy up. Tell nobody.", "He licked the ladle. Energy up. He feels sick."],
  tarred: ["SCHLOP. There go his boots.", "SCHLUP. Not AGAIN.", "“It’s WET, you pillock!”"],
  rollerBlocked: ["“SHIFT! It doesn’t do CORNERS!”", "“I can’t STOP! ...Oh. I can.”", "He was nearly a pizza."],
  peaEgg: ["That’s no egg! It’s a pea in a wrapper!"],
  tin: ["Granules! Go and thicken something."],
  tooWatery: ["Straight through it. It needs granules.", "That’s just water. Find some granules."],
  thickened: ["It’s thickening! Hit it again!"],
  gravyBeaten: ["Now that’s a gravy.", "Reduced.", "Stick that in your boat."],
  sold: ["“You’ve saved my Sunday.”", "“Is it the thick stuff?”", "Sold. Act natural.", "“I can feel my Yorkshires again.”"],
  noGranules: ["No granules left. Find a tin."],
  spotted: ["“OI! What’s in your POCKETS?”", "“STOP! In the name of GRAVY!”", "She’s seen you. LEG IT!"],
  gotAway: ["Lost her. Look casual.", "“I’ll remember that CROWN!”", "Got away. Smells of beef, but free."],
  caught: ["“See it. Say it. CONFISCATED.”", "NICKED! She’s confiscated your granules!", "“Is that UNLICENSED GRAVY, sir?” All confiscated!"],
  elonCrashed: ["Full self-crashing! Ladle him!", "He’s hit something! Ladle him!"],
  elonShrugged: ["Bounced off. Wait for him to crash."],
  elonHit: ["Straight in the crown!", "He’s posting about it.", "That’s going to stain."],
  delivered: ["Kerching.", "Lovely stuff."],
  forgotDinner: ["Not without that roast."],
  smashed: ["WAHEEEEY!", "Smash. The whole pub cheers."],
};
