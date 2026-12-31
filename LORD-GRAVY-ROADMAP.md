# The Adventures of Lord Gravy: roadmap

The game's own roadmap, from the Camden test to every pub on the site. What the game *is* lives in
the [game plan](./docs/ideas/lord-gravy-game-plan.md), and its words are defined in
[GLOSSARY.md](./GLOSSARY.md). The website's roadmap is [ROADMAP.md](./ROADMAP.md).

**The aim:** something daft that people love and share. Visits to the reviews are a bonus.

## How to read this

- Every checkbox is **one pull request** that takes about 15 minutes to review. Boxes are in build order.
- 🛑 marks a stop. **Only James can tick it.** Nothing below it starts until he does.
- Chunks 1 and 2 are broken into steps. Later chunks are outlines, and get their steps when the chunk before them is being played.
- Lists of pubs come from the [League of Roasts](https://rdldn.co.uk/league-of-roasts/) on 24 December 2026. † means closed or no longer doing roasts.

### Rules for whoever, or whatever, picks up the next step

1. Take the first unticked box that isn't below an unticked 🛑. If there isn't one, stop and say what is waiting.
2. Do that one box and nothing else. If it is too big for one pull request, split it here first.
3. Never merge. Open a pull request, with a screenshot if anything looks different.
4. Lines in “curly quotes” about a real pub must be real quotes from its review. Never invent anything about its staff, hygiene or crimes.
5. Every new area needs red phone boxes: add them to `PHONE_BOXES` in `phone-boxes.ts`. A test fails if an area hasn't got one.
6. Keep all words in `dialogue.ts`, or files like it, so James can read them.
7. Before opening the pull request, run the unit tests, the game's browser tests, the type check, lint and knip.

## Every pub is made by hand

A pub isn't done until it has all five:

1. A building and interior based on the real place.
2. Its real price and score, and a plate that matches the review.
3. Three or more real quotes.
4. One joke or character found nowhere else.
5. One small thing to do or discover there.

Bigger quests and jobs come on top. Every area gets at least one new job, one new quest and one new baddie.

## The map makes sense

London is squashed, but everything is in the right direction from everything else, on the right side of the
river and the canal.

- Work out where each new area and pub goes from the coordinates behind the site's [maps page](https://rdldn.co.uk/maps/), never from memory or whichever plot is free. Test it, as `map.test.ts` does for Camden.
- Areas join up, so he can walk between them, except for Harrow, which is too far. The train there is a proper ride, and its station is always open.
- The first visit is on foot, and he can take the train once he has had a roast there.
- The canal towpath is the back way across London, built a stretch at a time: Camden to King's Cross, then Islington, over the top past Angel because the tunnel has no towpath, then Hackney and Victoria Park, and the turning for Hackney Wick.

## Every area has its own locals

Two or three types of people found mostly in that area, mixed in with an ordinary London crowd. Each type
has its own look, its own way of getting about and its own things to say, and one of them is a proper
character with something for Lord Gravy to do.

| Area | Locals |
|---|---|
| Camden | Punks (built), goths (only at Halloween so far), and tourists who have stopped dead |
| Soho | Theatre types who never stop performing, media people having a “quick catch-up”, lost hen parties, gorgeous gay men and drag queens with a put-down for everything he's wearing, and **the Soho Silence Society**, who object to all of it and live in Surrey |
| Kentish Town | People trying very hard to have an edge, who have ironed their ripped jeans and are home by ten |
| Harrow on the Hill | People in tweed who live in a village, in Zone 5, and will tell you that it isn’t London. About half of everybody here is Indian, as in real life |
| Notting Hill | Tourists hunting for a blue door, people who have paid £9 for a broken lamp and won't stop telling you it's vintage, and trustafarians called Barnaby |
| King's Cross and Islington | Commuters running for trains, and couples arguing about sourdough |
| Shoreditch | **Hipsters:** skateboarders, unicyclists, enormous moustaches, tiny hats, and a man who only drinks coffee he has met |
| The City | Bankers on a Sunday with nobody to email |
| London Bridge and Borough | Food snobs, and joggers with no spatial awareness |
| Westminster and Mayfair | Politicians avoiding questions, and people whose dogs have better coats than he does |
| Hackney, Dalston and Hackney Wick | **Peak hipster:** all of the above from Shoreditch, plus penny-farthings, people who live on boats and won't stop saying so, and natural wine that tastes of shed |
| Clapham | Rugby shirts, all called Josh |
| Richmond and Barnes | Rowers, and an alarming number of labradors |

Other areas get theirs when their chunk or expansion is broken into steps. The joke is what people do, wear
and say, never their race, religion, sexuality, disability or how much money they haven't got.

---

## Chunk 0: Camden test (built)

Four pubs, glass collecting, Dripping Dave, King Elon and one golden potato.

- [x] It runs smoothly on James's phone (60 fps).
- [x] James can finish the King Elon quest without getting stuck.
- [x] 🛑 James finds the golden potato, and says whether he laughed out loud three times.
- [x] 🛑 James agrees to merge the game into `main`. The page is hidden from search engines, but anyone with the link could play it.

## Chunk 1: a richer Camden (9 pubs)

Camden sets the standard that every other area copies.

### People
- [x] A person builder with varied skin tones, hair, ages, builds and clothes, for men and women alike. Include headscarves and turbans, wheelchair users, and people with canes or guide dogs. Use it for everyone already in the game.
- [x] A busy High Street: people walking about, stopping, chatting and getting in the way.
- [x] Things to overhear as he passes, and a mix of people in the parts that matter: quest givers, bar staff and experts, never the punchline for who they are.
- [x] Check that the crowd still runs smoothly on a phone, with fewer people on slower ones.

### The calendar
- [x] The game starts on Sunday 18 December 2016. A roast moves time on by one Sunday, and occasionally two. Show the date on screen and save it.
- [x] Lord Gravy never eats the same roast twice. Pubs refuse a second one, and existing saves still work.
- [x] Snacks restore a little energy, now that repeat roasts can't.
- [x] A nap on a bench tops him up, so a skint player is never stuck. It doesn't move time on: only a roast does that.
- [x] Seasons on the streets: snow, blossom, sunburn and leaves. They follow the date, not the area he is in. Snow is rare: one Sunday a year at most, starting with the first.
- [x] A list of dated events, and the first one: Christmas 2016, with mulled wine.
- [x] Yearly events on a Sunday: Mother's Day (every pub fully booked but one, so a player never gets stuck) and Easter (an egg hunt, with a pea in disguise). A two-Sunday jump never skips an event.
- [x] Yearly events that need a nearby Sunday, the last in October and the first in November: Halloween (pumpkins, and half the crowd as ghosts) and Bonfire Night (fireworks, and a Guy that looks suspiciously like King Elon).

### A bigger Camden
About twice the size, so that the new pubs, jobs and finds have somewhere to go. Do this before the rest of "Things to do".
- [x] Only draw what is near him, so a bigger map doesn't slow phones down.
- [x] North: a road up to Primrose Hill, with a hill to stand on and a view. Leave room for Michael Nadra and York & Albany.
- [x] East and west: back streets, a longer canal path and a bigger market. Leave room for Guanabana and Yorkshire Burrito.
- [x] North-east: the way up to Dartmouth Park. Leave room for The Bull & Last.
- [x] Spread people over all of it, not just the High Street, and add night bus stops, tins and baddies to match.
- [x] Lime bikes, dumped all over the pavement: £1 for 30 fast seconds, then he dumps it as well. They turn up in December 2018, like the real ones.

### Things to do
- [x] Influencers, only where there's something to stand in front of: a stranger's doorstep in Notting Hill, the view from Primrose Hill and a cold lunch in Soho. He can take the photo, or get in the back of it. The pastel street in Notting Hill has one on every doorstep, and no way down it without walking through all of their photos. More of them belong in Shoreditch and Covent Garden, and never in Kentish Town.
- [x] Two punks on the bridge, who charge £1 for a photo.
- [x] A tattoo shop: a chicken on one arm and a gravy boat on the other.
- [x] The Gravy Run, a job with no fighting in it: he carries a full, wobbly gravy boat from one end of Camden to the other. Going too fast, bumping into people or being mugged by a pea spills some, and he is paid for what is left. (It replaces a logic puzzle about who ordered which roast, which was built and binned for not being fun.)
- [x] A second Camden job that pays better than collecting glasses. (The Gravy Run is it: up to £14 a go.)

### Pubs
- [x] The Bull & Last, Dartmouth Park (8.14). The thing to find there is a very long fork, which he puts back, because he prefers the ladle.
- [x] Michael Nadra, Primrose Hill (7.74)
- [x] Guanabana, Camden (7.22)
- [x] Yorkshire Burrito, Camden (7.15). Moved up from Expansion 4, because it has moved to Camden. Lord Gravy is appalled by the market's knock-off wrap once he has had the real thing.
- [x] York & Albany, Camden (7.03) †, with the first haunting: it serves him once, and is boarded up when he comes back. As in real life, squatters move in, and they buy granules off him.

### Once there are enough pubs
- [x] Bring The Lock Tavern and The Spread Eagle up to the five-point standard.
- [x] Bring The Enterprise and The Lord Southampton up to the five-point standard. Every pub in Camden has its own frontage now as well.
- [x] The Roast Passport: a stamp for every pub, with the date, the real score and what he scored it. A button on screen opens it.
- [x] Roast Reputation, and one pub that turns him away until he has some. It comes from roasts, good guesses and quests, and Michael Nadra needs 30.

### The map
- [x] Put the pubs where they really are, with Primrose Hill and Regent's Park to the west and Parliament Hill to the north.

### Traffic
- [x] Traffic and lights on a second road, at the north end.
- [x] Camden High Street: one way north and full of buses, with the market, the Roundhouse, a railway on arches with trains that stop on the bridge, and enormous things stuck on the shops.
- [x] When the calendar reaches 2025, close part of the High Street to traffic, as really happened. The real one closed on 5 May 2025, from Camden Town station to Hawley Crescent, and is staying closed. Nothing in the game can turn a corner, so the whole street loses its traffic.
- [x] Cars, cabs, lorries, cyclists and buses on the road across Camden, with none for ages and then three at once. They beep and slow down first, and being hit costs a little energy with no gore. The High Street stays for people. Traffic lights let people across, and a gravy tanker turns up now and then.

### Stop and play
- [x] 🛑 James reads the new words, using the Meh button, about five pubs at a time.
- [x] Rewrite everything on the Meh list. (There was nothing on it.)
- [x] 🛑 James plays the chunk and agrees to carry on.

## Next: Notting Hill (22 pubs)

Moved up from the expansions by James. **Do this before the rest of Chunk 2**, and don't wait for Soho's 🛑 boxes.

- [x] Put it on the map, from the real coordinates, with the walk there. It's in `london.ts` and [the picture](./docs/ideas/lord-gravy-london-map.svg).
- [x] The walk and the streets: Oxford Street carries on west to Marble Arch, then Bayswater Road beside Hyde Park. Portobello Road, with its market, pastel houses and its own locals.
- [x] The first five pubs: The Duke of Wellington (8.40, then 7.71 in 2025), The Mall Tavern (7.99), The Cock & Bottle (7.11), The Prince Bonaparte (7.09) and The Hillgate (7.06). Its other pubs stay in the expansions.
- [x] 🛑 James decides whether this replaces King's Cross and Islington in the first release, or is extra. It's extra: he wants everything.
- [x] 🛑 James reads the new words and plays it.

## Next: Kentish Town (5 pubs)

Moved up from the expansions by James, and built before he has read King's Cross and Islington's words. It's just east of Camden, along the top road, and north of the canal.

- [x] The walk and the streets: the top road carries on into Kentish Town, with a Tube station, a phone box, its own locals and a man with no edge. There's a plain building wherever a pub hasn't opened yet.
- [x] The Lion & Unicorn (7.81, £17.50: always sat right by the fire, with cauliflower cheese he didn't order) and the Junction Tavern (5.11, £16: "Fishcake at roast club", and somebody has to ask permission).
- [x] The Oxford (7.20, £16), which is The Parakeet (7.00, £26.50) when he goes back in 2024. Same building, with a new name and colour over the door. It's boarded up in between, and haunted by gravy you can see through. Trading Standards are outside, because the review says it "needs reporting" to them. They never say that they shut it, because they didn't.
- [ ] Bull & Gate (6.03, £17). Read the review first.
- [ ] The Gipsy Queen (8.68, £17.50, closed). It's further west in real life, so it goes in Camden, near The Lord Southampton. It's haunted once he has eaten there, and could hide a golden potato.
- [ ] The area's own job, quest and baddie, once James has played the first three pubs.
- [ ] 🛑 James reads the new words and plays it.

Left for later: The Vine (7.21), which doesn't fit where it really is, and Nanny Bill's at The Abbey Tavern (7.22), a pop-up.

## Next: Harrow on the Hill (2 pubs)

Moved up from the expansions by James. It's at the end of the Metropolitan line and too far to walk to, so he goes by train and we watch it go.

- [x] The train: out of Baker Street, through a tunnel, past Wembley and up to Harrow, with Lord Gravy out of the roof. He can skip it, and it's skipped for anybody who has asked for less movement. It's free to get home from Harrow if he's skint, so that he's never stuck there.
- [x] Laid out as it really is: the modern town centre behind the station, then suburban semis, then a climb up The Grove to the old village, with St Mary's, Harrow School, The Castle and a man guarding the border. The White Horse is down the far side, to the west. It's a real slope: see `HARROW_SLOPES` in `camden.ts`. The tweed is only in the village.
- [x] The Castle (6.80, £16: a room full of clocks that don't work) and The White Horse (8.23, £18.95: three meats and a goodbye). The site's maps page has The White Horse in Brixton, so its place on the map is from OpenStreetMap.
- [ ] The area's own job, quest and baddie, once James has played it.
- [ ] 🛑 James reads the new words and plays it.

## Chunk 2: Soho (17 pubs)

### Getting there
- [x] Lay out every area in the first release on one squashed map, from the real coordinates. It's in `london.ts`, and [there is a picture](./docs/ideas/lord-gravy-london-map.svg).
- [x] Split the world into areas that load as he reaches them.
- [x] The walk from Camden to Soho, down Hampstead Road. Soho has its streets and plain buildings, with one standing wherever a pub will go.
- [x] Soho's streets and crowds, with its own locals. Each area only needs a list of who lives there: see `soho-people.ts`.
- [x] Trains between areas, for a small fare. A station opens once he has had a roast in its area, and Camden’s is always open.

### Things to do
- [x] New baddie: burnt Yorkshire puddings. They charge like bulls and are too hard for the ladle, so he gets one to roll through some spilt gravy, then flattens it. A man in Soho buys them as roof tiles, until his roof is done. See `yorkies.ts`.
- [x] Pigeons, in every area. They fly off when he gets close, and come running for the crumbs. See `pigeons.ts`.
- [x] New job, on the Tube: teaching tourists which side of the escalator to stand on. Once a week, with a man in a hat who won't move, and "See it. Say it. Sorted." going off every few seconds. It's only in the busiest stations, Oxford Circus and King's Cross St Pancras, and read out loud if the sound is on.
- [x] Oxford Street has proper shops, from Sparks & Mencers to We Sell Fridges, and a stall that sells Union Jack beanies.
- [x] Bookings. Blacklock always has a table, six Sundays away. The Devonshire is nearly impossible, as in real life: its tables for three Sundays' time come out on a Thursday at 10:30 and have gone in 15 minutes, and he gets one go a week, when his alarm goes off between one Sunday and the next. His tables go in a diary, where he can cancel them. If he eats elsewhere on the day it costs him £20, or £50 somewhere really posh. He eats elsewhere until his table comes up, and can skip the wait if he has nowhere else left to eat.
- [x] The Soho Silence Society: clipboards, high-vis and a petition against fun. They turn up wherever anybody is enjoying themselves, and not one of them lives there. A parody, so never the real society's name.
- [x] A drag queen who takes him in hand: Anita Basting. Camp, filthy and much quicker than he is: she gets the laughs, and he is what she's laughing at. She gives him a feather boa, then teaches him to strut. Once he can, the hen party will buy the boa off him.
- [x] A Soho quest: get one loud, glorious night past the Soho Silence Society. He rounds up three acts for Anita Basting, then ladles gravy over the marchers' placards before they reach the plug. After that she'll do an encore whenever he likes, for less money.
- [x] The second golden potato, found by solving a puzzle. It's in one of the five best roasts in Soho and Notting Hill (8.4 or more, so The Devonshire is one of them), and different in each game. Five people saw where it went, one of them is lying, and what they say is written in his passport. See `potato-puzzle.ts`.
- [x] The running joke that Lord Gravy wants a Spanish wife. It's only ever a line here and there, in every area, and always on him. There's no wife hunt to play. Sharon from Basildon, in Soho Square, gets his hopes up.
- [x] The ongoing story of Inés, a flamenco dancer who really is from Seville. He finds her somewhere different each time, makes a mess of it, and she walks off and isn't seen for eight weeks. Her brother Rafael, in Notting Hill, knows where she is. There are six parts so far (see `flamenco.ts`), and in the last one she tells him to come back when he's had 350 roasts.

### Pubs
- [x] The Devonshire, Soho (8.64)
- [x] Blacklock, Soho (8.48)
- [x] Sussex Bar & Restaurant, Soho (8.86)
- [x] Ember Yard, Soho (8.40)
- [x] L’Escargot, Soho (8.27)
- [x] Temper, Soho (8.21, then 8.12 on a second visit)
- [x] The Ganton Arms, Soho (5.51)
- [x] Café Kitty, Soho (6.25) †

### Stop and play
- [x] 🛑 James reads the new words, using the Meh button.
- [ ] Rewrite everything on the Meh list.
- [x] 🛑 James plays the chunk and agrees to carry on.
- [ ] 🛑 Friends test: about five people who haven't seen it play from the start with no help. Write down where they get stuck and what makes them laugh.
- [ ] Fix what the friends test finds.

## Livelier walks between areas

James finds the walks a bit quiet. These are ideas, not promises: pick one or two for each walk, and leave some quiet stretches so that the busy bits feel busy. None of them should stop him getting where he's going.

**Any walk**
- [x] Small things that happen now and then, and never the same one twice running: a pigeon stealing his crown, and a marathon coming the other way. See `walk-things.ts`.
- [ ] A man who needs help with a sofa, taking his turn with the pigeon and the marathon.

**Covent Garden** (when it's built)
- [ ] A busker who only knows one song, and changes the words to be about whatever Lord Gravy did last. James wants to keep this one for here.

**Hampstead Road**
- [x] Roadworks with one man digging and nine watching. Lord Gravy can become the tenth, for £2 a minute, until somebody asks him a question. Once a week. See `roadworks.ts`.
- [x] The two giant black cats outside the old cigarette factory, whose eyes follow him, and who go for his crown. See `hampstead.ts`.
- [x] Sofa shops on Tottenham Court Road, with one he can sit on for some energy, once a week.
- [x] The BT Tower, where he's 37 years late for the revolving restaurant.
- [x] A runaway roast potato to chase, before a pigeon gets it.
- [ ] Two old men on a bench, playing Mornington Crescent.
- [ ] Jeremy Bentham in his glass case, who is a very good listener.
- [ ] Two people stuck in a doorway with a sofa, who need somebody to shout "PIVOT".
- [ ] A bus replacement bus replacement service.

**Oxford Street**
- [ ] Go inside an American sweet shop. Nobody has ever bought anything. He tries, and the whole shop panics.
- [ ] A golden ladle in a closing down sale. It's £500, then £5, then £500 again when he gets his money out.
- [ ] Get from one end to the other without being handed a leaflet.

**Marble Arch to Bayswater Road** (the quietest, so do this one first)
- [x] A rival at Speakers' Corner, Sir Justin Jugg, who thinks gravy should go on the side. A shouting match: pick the best line each time, and the crowd moves to whoever is winning. Once a week.
- [ ] Rickshaws covered in pink fur, playing terrible music. A quick lift to Notting Hill, at a price that changes when he gets there.

**Hyde Park**
- [ ] Pedalos on the pond, shaped like gravy boats. Race one.
- [ ] Deckchairs: sit down for a rest, and a man appears from nowhere wanting £3.
- [ ] Winter Wonderland every December, where a sausage costs more than a roast.

## Better graphics

Done before the other pubs, so they all get the new look from the start.

- Shadows and warmer light, with a setting to turn them off on slow phones.
- Street details: lamp posts, bins, pigeons, chimney smoke and rippling water.
- Funnier characters: proper arms and walks, faces, and a more ridiculous Lord Gravy.
- 🛑 James checks it still runs smoothly on his phone.

## Chunks 3 to 6: the rest of the first 51

From here, main missions send him right across the city, not just round one area. Each chunk ends with James reading the words and playing it.

Each new area can have its own burnt Yorkshire puddings: add to `YORKIE_HOMES` and `SPILLS` in `yorkies.ts`. No more of them in Camden, Soho or Notting Hill.

### Chunk 3: King's Cross and Islington (30 pubs)
- The Baring (8.42), Rotunda (8.25), The Tamil Crown (8.11), The Harrison (7.99), The Old Queen’s Head (7.07), Bar & Block † (8.34, then a catastrophic 3.90), Drake & Morgan (3.82) and The Islington Town House (1.60).
- The first cross-city mission.

#### Getting there
- [x] The canal towpath from Camden, with narrowboats, ducks and aggressive joggers, who shove him, or knock him in if he's walking beside the water. The canal turns corners because the map can't do diagonals. See `joggers.ts` and `canal-models.ts`. There are cyclists as well, who go in the canal if he gets the ladle in first. It's like the dodgems: they all swerve about over the whole path and bounce off each other, sometimes stopping for a stare, and he spends a couple of seconds in the water when he's knocked in. See `towpath.ts` and `towpath-cyclists.ts`.
- [x] King's Cross's streets and crowds, as far east as the Caledonian Road: both stations, Granary Square and its fountains, commuters running for trains, and couples arguing about sourdough. See `kings-cross.ts`.
- [x] Two more burnt Yorkshire puddings, one of them on the towpath.
- [x] Islington's streets, over the top of the tunnel: Upper Street, Essex Road, the market on Camden Passage, Jeremy Corncobyn and his marrows (with a rally outside for the June 2017 election, see `rally.ts`), and the canal where it comes out again. See `islington.ts`.
- [x] In January there are more than twice as many joggers and cyclists on the towpath, all with New Year's resolutions.
- [x] King's Cross St Pancras station, on the Northern, Victoria and Circle lines.
- [x] A job that only King's Cross has: platform announcer, once a week. Commuters shout where they're going, and he has to shout the right platform before the train leaves, while the board keeps changing its mind.

#### Pubs
- [x] The four that are in King's Cross: Rotunda, The Harrison, Drake & Morgan and Bar & Block, which he can go back to from 2025, as James did. After that it's haunted by its own air conditioning.
- [x] The four that are in Islington: The Baring, The Tamil Crown, The Old Queen’s Head and The Islington Town House. The Baring is good enough to hide the second golden potato, and won't let him in until he has a Roast Reputation of 90, which makes him Lord of All Gravies. The internet makes him rule on whether The Tamil Crown's is a roast dinner. Everybody in the pub loves it.
- [x] **The black gravy.** The Islington Town House scored 1.60, because the gravy tasted of road resurfacing tar. (A boss fight with it was built and binned: James didn't like it. The jokes belong at the table.) See `tar.ts`.
  - [x] After he has scored it, somebody asks how it was. If he says it was fine, that's that. If he tells the truth, he's offered 25% off, then 50%, and if he still wants more he's thrown out with nothing. (Pulling the pork out of the gravy was built as a game and binned.)
  - [x] Outside, Barry Cade's gang have run out of tar for the road, until Lord Gravy eats there. After that it's finished, wet and sticks to his boots, and Gary can't get off the steamroller.
  - [x] It's down his front, and people mention it, until he has a roast that scored 8 or more.
- [ ] 🛑 James reads all the new words, and plays it.

### Chunk 4: Shoreditch and the City (37 pubs)
- The first hipsters, on skateboards and unicycles. They weave through the crowd, and fall off if he swings the ladle near them.
- Blacklock, Shoreditch (9.29), The Old Red Cow (8.62, then 4.66), Duck & Waffle (8.21), Clutch † (8.10), The Princess of Shoreditch (7.94), Hawksmoor, Spitalfields (6.93) and Dirty Dicks (4.25).

### Chunk 5: London Bridge and Borough (44 pubs)
- Elliot’s (8.82), The Gladstone Arms (8.47), Oblix @ The Shard (8.11), The Laughing Gravy † (7.97), Roast (7.35), Swan At The Globe (6.16) and The Market Porter (6.07).
- The Laughing Gravy is the star haunting. It is a real pub, and it had to be done.

- [ ] New baddie: Donald Grump, moved here from Soho. He's building a wall of mashed potato along the Thames, to stop people from south London getting into north London, and says that the peas will pay for it. His weakness is being ignored.

### Chunk 6: Westminster and Mayfair (51 pubs)
- The George, The Strand (9.02), Kerridge’s Bar & Grill (8.88), The Connaught Grill (8.22, £78), The Footman (8.15, then 4.99), The Grill At The Dorchester (7.80, £80), Tattershall Castle (5.07) and London Business School (2.30, £5.85).
- Jobs that pay enough for an £80 roast, as a ridiculous life achievement.
- The third golden potato, hidden at random somewhere in chunks 3 to 6, and won with a heist or a chase.

#### Moved up: London Business School
James's second ever roast, so it comes early, after Lord Gravy's first. It was a mystery shop. The rest of Westminster waits its turn.

- [x] The walk through Regent's Park from Camden, past London Zoo, the boating lake and a boot camp, to the first block of Baker Street. Phone boxes all over the map. See `regents-park.ts`, `zoo.ts` and `phone-boxes.ts`.
- [x] The mission: after his first roast, whichever phone box is nearest rings, wherever he is in London. Dressed as a student, he asks about joining the gym, buys what's on the list from the shop, has the roast in the canteen (2.30, £5.85) and fills in a report from memory. The more he noticed, the more he's paid. Nobody rumbles him, because nobody rumbled James. The gym, the shop and the canteen are three rooms in a row, and he walks between them: see `school.ts`. The train to Baker Street is open while he's on the job, and once he's had the roast. Add `?pub=london-business-school` to the address to start outside. See `mission.ts`.

### Events the first release can reach
Christmas 2016 and the snap election (June 2017). The date only depends on how many roasts he has eaten, so about 45 of them reach the end of 2017, wherever he has been.

#### More for the 2017 election
Built so far: the rally outside Jeremy Corncobyn's house, from 7 May to 18 June 2017. In build order, funniest first:

- [ ] **The Gravybot.** Theresa Mayonnaise turns up outside pubs in Notting Hill, Soho and Camden with a lectern and a very small crowd, all of them holding the same sign. Whatever he asks her, the answer is “strong and stable gravy”. Ask three times and she needs turning off and on again. She'll only admit to one naughty thing: running through a field of peas.
- [ ] **The recount in Notting Hill.** Labour really did win Kensington by 20 votes, after three counts. On the Sunday after the vote, nobody can agree how many roast potatoes are in a bowl, and he has to count them while people keep eating them. A quick job, paid by how close he gets.
- [ ] **Posters in windows.** Nearly every window in Islington, Camden and King's Cross is for Corncobyn. Notting Hill is split down the middle of the street. One house in Islington has a tiny blue poster, very low down, and whispers.
- [ ] **Dogs at polling stations.** A queue of dogs outside a church hall, all waiting to vote. The guide dog's the only one with ID.
- [ ] **The canvassers.** They follow him with clipboards, asking if they can count on his vote. He's a lord, so he hasn't got one. They ask again.
- [ ] **The Sunday after.** Nobody's won and everybody's celebrating, apart from the woman who called it. Corncobyn's crowd are still singing. Lord Gravy's asked to prop up the government for a billion pounds, and asks for it in gravy.

## Public release

- [x] Sound, off until switched on: people, traffic, splats, and music for the Loud Night. Done early, because the Loud Night was silent without it.
- [x] On phones, most of the stats are behind a Menu button, and the first tap goes full screen. iPhones only do that from the Home Screen. See `small-screen.css`, `phone-menu.ts` and `full-screen.ts`.
- Saves that follow the player between devices when signed in.
- A picture to share when a golden potato is found.
- Playable by keyboard alone, with reduced motion respected and words that work with a screen reader.
- Remove the Meh button and the frame rate display.
- Remove the `lordGravy` feature flag, let search engines find the page, and link to it from the site.
- 🛑 James has read every word, checked which pubs are still open, and says go.

## Expansions: the rest of London, in the order he reviewed it

Fifteen pubs and one golden potato at a time. Each expansion also brings a new job, quest, baddie and stretch of the city, and ends with James playing it. Only the next two are ever broken into steps.

That makes 394 places and 26 golden potatoes. At one or two Sundays a roast, eating at all of them takes
Lord Gravy from December 2016 to about December 2026, which is how long it really took.

Players carry on with the same game, and the new potato is hidden in the new batch if a pub there scores 8 or more, or anywhere in London if not.

Inés comes back when he has 350 roasts in his passport, to hear one sentence about potatoes. James to decide what happens next. She can also have more parts along the way, as each area opens.

Dated events to use along the way:

| When | What |
|---|---|
| 2018 | The Beast from the East, the royal wedding (May), the heatwave, and **football's coming home** (June and July) |
| 2019 | Brexit day, repeatedly |
| January 2020 | One odd person on the Tube in a mask |
| March 2020 | **The pandemic, around Expansion 6.** Everyone panics: masks, empty shelves, shut pubs, takeaway roasts, one-way systems and the Scotch egg as a “substantial meal”. The jokes are about the rules and the hoarding, never about people being ill. Details to be agreed with James. |
| Summer 2021 | Football's coming home, again |
| 2022 | The Jubilee, 40°C, the Lionesses actually bringing it home, and a prime minister outlasted by a lettuce |
| 2023 | The Coronation |
| Summer 2024 | Football's coming home. It isn't. |
| Summer 2025 | The Lionesses do it again |

### Elections
Every one that falls inside the game, and he can see all of them if he eats enough. Each needs one thing to look at and one thing to do, built with the expansion that reaches it.

**London's a leftie city, and the map should show it.** Inner London is red, and getting greener: Camden, Islington, King's Cross, Hackney and most of the south-east. The blue bits are out west and south-west, and round the edge. So posters, crowds and what people mutter change as he walks, and a Tory in Hackney gets the look he gives a boiled carrot.

| When | What | Idea |
|---|---|---|
| May 2018 | Council elections | Nobody knows it's on. One man does, and he won't stop talking about bins. |
| May 2019 | European elections, which weren't meant to happen | Everybody votes for whoever they're least cross with. Milkshakes are being kept away from politicians, so he can't have one either. |
| December 2019 | General election | In the dark, the rain and the Santa hats. Boris Yorkshire Pudding is hiding in a pub fridge. London votes one way and the country the other, so everybody in Islington is face down in their gravy. Notting Hill turns blue again. |
| May 2021 | Mayor, a year late | Twenty candidates and a very long ballot paper. A man with a bin on his head has the only sensible policy on the price of croissants. |
| May 2022 | Council elections | Westminster and Wandsworth turn red for the first time in decades. Somebody in Mayfair has fainted on a butler. |
| Autumn 2022 | Not an election, which is the joke | Three prime ministers in two months, and the lettuce. He's served by a different one each Sunday. |
| May 2024 | Mayor again | Binman's back. Croissants have gone up. People in outer London are chasing a camera on a pole. |
| July 2024 | General election | Called in the pouring rain, with a song drowning him out. **Corncobyn stands on his own against his old party, and wins Islington**, so the rally comes back with the same eleven teenagers. They're 25 now, and their knees hurt. |
| May 2026 | Council elections | The Greens take three councils, Labour loses about half of its own, and Westminster goes back to blue. Hipsters are unbearable about it. Check which three before writing it. |

- Everybody gets it, whoever they vote for. The jokes are about politicians and what people are like at elections, never about who somebody is or where they're from.
- [ ] 🛑 James decides whether politicians have silly names, as Corncobyn and Donald Grump do, or their real ones. The names above are only suggestions until then.
- Nothing about any election is made harder or easier by how the player votes, and the game never asks.
- [ ] 🛑 James picks which of these are worth building.

- [ ] The swan with a criminal record, once there's a stretch of river in south-west London. It guards the towpath, and can only be paid off in Yorkshire pudding. Moved here from Hyde Park.

### Expansion 1: reviewed December 2016 to July 2017 (65 pubs)
The Castle, Harrow (6.80); The Oxford, Kentish Town (7.20) †; The Prince’s Head, Richmond (8.00); Buckingham Arms, Westminster (7.40); Bunch Of Grapes, London Bridge (7.50); The Hereford Arms, Gloucester Road (8.03); The Bedford, Balham (3.40); The Old Brewery, Greenwich (7.25); The Three Jolly Wheelers, Chigwell (4.79); The Red Lion, Westminster (4.38); The Crabtree, Fulham (7.32); The Elgin, Maida Vale (7.28); Prince Of Wales, Putney (7.04); Hanger, Fulham (7.86) †.

### Expansion 2: reviewed August 2017 to January 2018 (80 pubs)
The first trip to Hackney, so this is where peak hipster arrives.

The Dove, Hammersmith (8.51); Florentine, Lambeth (5.98); The Junction Tavern, Kentish Town (5.11); Crown And Anchor, Brixton (7.02); The Happy Man, Egham (7.37); The Clockhouse, Peckham (6.96); The Lamb, Bloomsbury (7.28); The Lighterman, King’s Cross (8.06); Ye Olde Rose And Crown Theatre Pub, Walthamstow (7.48); The Abbeville, Clapham (8.16); No 32 The Old Town, Clapham (4.82); The Cat & Mutton, Hackney (7.68); Rabbit, Chelsea (6.15); The Horseshoe, Hampstead (8.04); Pedler, Peckham (7.80) †.

### Expansion 3: reviewed January 2018 to May 2018 (94 pubs)
The Sun Inn, Barnes (7.01); The Distillers, Hammersmith (6.42); The Narrowboat, Islington (8.02); The Grove, Balham (6.44); The Selkirk, Tooting (8.24); The People’s Park Tavern, Hackney (5.52); The Pig & Butcher, Islington (7.63); The Ship Tavern, Holborn (7.75); The Northcote, Clapham Junction (4.96); Malt & Pepper @ Simon The Tanner, Bermondsey (7.71) †; The Woolpack, Bermondsey (7.12); Punch Tavern, City Of London (6.72); The Cow, Westbourne Park (7.76); Leman Street Tavern, Aldgate (8.18).

### Expansion 4: reviewed May 2018 to September 2018 (108 pubs)
Lady Mildmay, Stoke Newington (7.64); Dessert Deli, Clapham Junction (8.43) †; The Duchess Of Kent, Islington (6.81); The Morpeth Arms, Pimlico (6.69); Heirloom, Crouch End (4.88) †; Smokey Tails @ The Star Of Bethnal Green, Bethnal Green (8.08) †; Ben’s Canteen, Earlsfield (8.05) †; The Princess Victoria, Shepherd’s Bush (7.79); The Walmer Castle, Notting Hill (7.29) †; The Dartmouth Arms, Gospel Oak (7.61); The Avalon, Balham (5.60); Metro Garden, Clapham (6.31) †; The Green, Clerkenwell (7.18); The Conquering Hero, Upper Norwood (7.67).

### Expansion 5: reviewed September 2018 to January 2019 (123 pubs)
Smith’s Of Smithfield, Farringdon (8.50) †; The Hand Of Glory, Dalston (7.82); The Rose, Fulham (7.08); The Windmill, Clapham (7.47); Riverford @ The Duke Of Cambridge, Islington (7.70) †; The Dean Swift, Tower Bridge (7.78); East Dulwich Tavern, East Dulwich (5.05); The Foresters Arms, Hampton Wick (7.41); The Alexandra, Wimbledon (8.04); Gaucho, Tower Bridge (7.11); The Vine, Kentish Town (7.21); The Flask, Highgate (6.58); Nanny Bill’s @ The Abbey Tavern, Kentish Town (7.22) †; Coal Rooms, Peckham (8.01) †; The Little Blue Door, Fulham (8.72) †.

### Expansion 6: reviewed January 2019 to June 2019 (138 pubs)
Hatched, Battersea (7.91) †; The Chelsea Pig, Chelsea (5.93) †; The Orange, Belgravia (6.85); The Marlborough, Richmond (6.37); The Gipsy Queen, Kentish Town (8.68) †; The Greyhound, Kew (6.65); The Gun, Docklands (8.00); Hack & Hop, City (7.14) †; Eat Lagom @ Hackney Church Brew Co, Hackney (6.01) †; The Three Crowns, Shoreditch (7.58); The Ivy House, Nunhead (6.76); The Grocer, Spitalfields (4.94); Black Star Kitchen @ The Star by Hackney Downs, Hackney (7.30) †; Fox And Anchor, Barbican (7.72); Osteria Wolf, Stoke Newington (8.45) †.

### Expansion 7: reviewed June 2019 to October 2019 (153 pubs)
Paradise by way of Kensal Green (6.22); Treehouse, Croydon (4.50); The Honor Oak, Honor Oak (5.23); The Brown Dog, Barnes (5.99); Paternoster Chop House, St Pauls (5.66); Percy & Founders, Fitzrovia (6.90) †; The Ship, Wandsworth (6.73); Boxcar, Marylebone (7.26) †; The Star, Belgravia (7.27); The Hand In Hand, Wimbledon (4.98); The Holly Bush, Hampstead (7.77); Bull & Gate, Kentish Town (6.03); The White Bear, Ruislip (5.08); The Narrow, Limehouse (6.48) †; Mr Fogg’s Tavern, Covent Garden (7.52).

### Expansion 8: reviewed October 2019 to January 2020 (167 pubs)
Knife, Clapham (7.85); Skewd Kitchen, Cockfosters (8.05); The Eagle, Ladbroke Grove (7.03); Madame Pigg, Dalston (9.14) †; Balham Bowls Club, Balham (5.88); The Hoxton, Holborn (6.88); Stoke House, Victoria (5.15) †; Oslo, Hackney (7.69) †; The Royal Oak, Harlesden (7.35) †; The Anglesea Arms, South Kensington (6.85); Wheatsheaf, Borough (8.03); Palmer’s Restaurant, Bethnal Green (6.89); The Carpenters Arms, Shoreditch (6.70); The Gun, Spitalfields (6.51).

### Expansion 9: reviewed February 2020 to November 2020 (182 pubs)
Poplar Cafe, Poplar (3.85); Mac & Wild, Fitzrovia (8.53) †; The Herne Tavern, East Dulwich (6.18); 24 The Oval, Oval (6.24); The Case Is Altered, Eastcote (7.17); Brasserie Blanc, Southbank (6.94); The Spaniard’s Inn, Hampstead (7.05); The Bridge Hotel, Greenford (7.20); The Express Tavern, Brentford (6.82); The Flask, Hampstead (7.88); The Grazing Goat, Marylebone (7.98); Wood Street Bar & Restaurant, Barbican (8.65) †; The Drapers Arms, Islington (7.23); The Hunter S, Dalston (7.01); The Albion, Islington (7.44).

### Expansion 10: reviewed December 2020 to August 2021 (197 pubs)
The Alma, Canonbury (8.30); The Beast of Brixton, Brixton (8.26) †; The Red Lion, Barnes (7.10); The Stag, Belsize Park (6.63); The Woodman, Highgate (6.47); The Albert Arms, Elephant & Castle (7.95); The Guinea Grill, Mayfair (7.03); The Quality Chop House, Farringdon (7.57); The Albany, Twickenham (8.38); Black Dog Beerhouse, Brentford (7.36); Thatched House, Hammersmith (7.13); The Jugged Hare, Barbican (7.96); The Fox & Pheasant, Chelsea (8.75); Heidi, Balham (8.05) †; The Culpeper, Whitechapel (6.95).

### Expansion 11: reviewed August 2021 to December 2021 (212 pubs)
The Blue Boar, Westminster (8.46); The Royal Oak, Marylebone (7.66); The Farrier, Camden (6.61) †; The Bridge, Barnes (7.33); The Devonshire, Balham (6.78); The Duchy Arms, Kennington (5.75); The Snooty Fox, Canonbury (7.87); Parlour, Kensal (6.55); The Colonel Fawcett, Camden (7.62); Toby Carvery, Snaresbrook (6.20); The Jolly Gardeners, Putney (5.20); Dean Street Townhouse, Soho (7.04); The Swan Inn, Isleworth (6.91); Fed & Watered, Acton (8.07) †; The Coal Shed, Tower Bridge (8.20).

### Expansion 12: reviewed December 2021 to April 2022 (227 pubs)
The Florence, Herne Hill (7.00); The Bobbin, Clapham (8.12); Job Centre, Deptford (2.81); The Broadcaster, White City (7.53); The Alpaca, Islington (7.24); Eat 17, Walthamstow (7.38) †; Perry Hill Pub, Perry Hill (7.16); The Old Bull & Bush, Hampstead (6.11); The Lion And Unicorn, Kentish Town (7.81); Jones & Sons, Dalston (6.70) †; Tila, Deptford (8.10) †; Cow & Pig, Bromley (7.65); 12:51, Highbury (8.44) †; The Bird In Hand, Brook Green (7.95); Grow, Hackney Wick (4.95).

### Expansion 13: reviewed May 2022 to August 2022 (242 pubs)
Lore Of The Land, Fitzrovia (8.19); The Mayflower Pub, Rotherhithe (6.86); Oak And Pastor, Archway (7.63); The Duke Of Hamilton, Hampstead (8.35); The Duke, Wanstead (7.62); Smokehouse, Islington (7.15) †; The Londesborough, Stoke Newington (7.34); The New Inn, Ealing (3.11); Hereford Road, Notting Hill Gate (7.09) †; The Ladbroke Arms, Holland Park (9.05); The Crown, Islington (6.04); The Leytonstone Tavern, Leytonstone (7.77); Number 90, Hackney Wick (6.36); The Kennington, Oval (6.71); The Scolt Head, Dalston (7.06).

### Expansion 14: reviewed September 2022 to January 2023 (257 pubs)
The Royal Oak, Bethnal Green (6.84); Lord Napier Star, Hackney Wick (6.12); The Clissold Arms, East Finchley (7.16); The Trafalgar Arms, Tooting (7.31); Little Bay, Croydon (6.71); Café Van Gogh, Brixton (4.55) †; The Well’s Tavern, Hampstead (7.42); The Duke Of Wellington, Marylebone (7.43); The Cumberland Arms, Olympia (7.67); The Black Lion, Kilburn (8.55); Adam And Eve, Oxford Street (5.90); Popup With Kieran @ The Haven Arms, Ealing (7.51); The Peasant, Clerkenwell (7.73) †; The Duchess, Marylebone (8.13); Blacklock, Covent Garden (8.17).

### Expansion 15: reviewed February 2023 to May 2023 (272 pubs)
Ganley’s Irish Bar, Morden (6.50); Cue Point @ Orbit Beers, Walworth (7.12); The Grapes, Limehouse (4.85); The Barley Mow, Mayfair (7.25); Whole Beast @ The Fat Walrus, New Cross (8.22) †; The Prince, Stoke Newington (8.29); The Roebuck, Chiswick (6.87); The Wilton Arms, Belgravia (7.45); The Holland, Kensington (7.75); Bistro Union, Clapham (6.74); Barge East, Hackney Wick (7.93); Fallow, St James’s (8.01); Browns, Covent Garden (6.01); Cora Pearl, Covent Garden (8.49); Ladywell Tavern, Ladywell (6.67).

### Expansion 16: reviewed June 2023 to October 2023 (286 pubs)
The Crooked Billet, Clapton (7.17); The Star Of The East, Poplar (8.14); The Old Nun’s Head, Nunhead (7.21); The Green Goose, Bow (4.44); The Talbot, Dalston (7.82); The Harwood Arms, Fulham (9.10); Dog & Fox, Wimbledon (6.38); The Apollo Arms, Clapham (6.19) †; The Antelope, Belgravia (6.45); Goodman, Canary Wharf (8.09) †; Clapton Country Club, Clapton (8.15); The Queens, Crouch End (7.29); Trafalgar Tavern, Greenwich (6.08); The Red Lion & Sun, Highgate (8.70).

### Expansion 17: reviewed October 2023 to April 2024 (301 pubs)
The White Horse, Harrow (8.23); Ponte Nuovo, Croydon (6.77); Mr Fox, Croydon (7.39) †; Renegade Urban Winery, Walthamstow (7.70); Old Fountain, Shoreditch (5.55); The Nelson’s, Bethnal Green (8.08); Rose And Crown, Wimbledon (4.60); The Parakeet, Kentish Town (7.00); Langan’s Brasserie, Mayfair (7.06); The Cleveland Arms, Paddington (7.07); The Boot, King’s Cross (7.26); The WB Yeats, Finsbury Park (8.28); The Leyton Star, Leyton (7.66); The Rose & Crown, Enfield (8.19); St John’s Tavern, Archway (7.83).

### Expansion 18: reviewed April 2024 to August 2024 (316 pubs)
The Claddagh Ring, Hendon (7.38); Mondo Sando @ The Grove Tavern, Camberwell (6.82); Shinner And Sudtone, Sutton (6.05); Kix Bar & Kitchen, East Dulwich (7.14); Booking Office 1869, King’s Cross (6.98); Clink Restaurant, Brixton (6.60); The Cadogan Arms, Chelsea (7.73); The Sekforde, Clerkenwell (7.05); The Laundry, Brixton (5.31); Ffiona’s, Kensington (4.53); Old Compton Brasserie, Soho (7.44); The Great Chase, Islington (7.59); Kudu Grill, Nunhead (7.04) †; The Angel Of Bow, Bow (5.22); The Old Bank Of England, Fleet Street (5.69).

### Expansion 19: reviewed September 2024 to February 2025 (330 pubs)
The Magdala Tavern, Hampstead (7.08); The Store, Croydon (5.85) †; Roe, Canary Wharf (8.13); Annie’s, Chiswick (7.90); The Larrik, Marylebone (6.92); Blacklock, Canary Wharf (8.71); The Rose And Crown, Clapham (5.30); The Collab, Walthamstow (7.27) †; Albert’s Schloss, Soho (7.32); Mare Street Market, King’s Cross (7.02) †; The Victoria Inn, Peckham (7.79); The Hare & Billet, Blackheath (5.01); The Wilmington, Clerkenwell (7.56); The Westbourne, Westbourne Park (7.86).

### Expansion 20: reviewed February 2025 to July 2025 (345 pubs)
The White Horse, Brixton (5.94); The Prince, Wood Green (5.81); The Railway, Teddington (8.58); FOWL, Piccadilly Circus (7.84); The Rose, Battersea (7.97); Origin, Farringdon (8.25); The Camberwell Arms, Camberwell (7.30); The Rosy Hue, Elephant & Castle (6.52); INIS, Hackney Wick (8.16); The Raglan, Walthamstow (8.40); The Larkshall, Chingford (8.72); Tulse Hill Hotel, Tulse Hill (6.06); The Anglesea Arms, Hammersmith (7.55); William IV, Shoreditch (4.75); The Dragon Flame BBQ @ Orbit Beers, Walworth (7.05).

### Expansion 21: reviewed July 2025 to December 2025 (360 pubs)
The Duke Of Greenwich, Greenwich (7.40) †; The Libertine, Bank (7.89); The Whippet Inn, Kensal Rise (6.09); The Old Red Lion, Kennington (6.28); Alice House, West Hampstead (6.30); Ruff’s Bistro, Walthamstow (7.10); The Marksman, Bethnal Green (7.54); The Candlemaker – SMOK’D, Battersea (5.75); The Audley Public House, Mayfair (7.83); The Blue Stoops, Notting Hill (7.26); Meli-Melo, Brick Lane (8.12); Out-Back @ The Hawke Pub, Hackney (8.10) †; The Clement Attlee, Limehouse (7.61); The Old Ship, Hackney (7.28); The Salusbury, Queen’s Park (7.01).

### Expansion 22: reviewed January 2026 to June 2026 (375 pubs)
Hat & Feathers, Clerkenwell (6.97); The Gardeners, Southfields (7.39); Brook House, Fulham (6.27); The Black Eel, Dalston (7.00); The Red Setter, Clapham (5.92); 1 Lombard Street Bar & Restaurant, Bank (7.22); Ekstedt, Westminster (7.28); The Royal Oak, Watford (7.71); The Duke Of Sussex, Chiswick (6.75); The Prince Arthur, London Fields (7.27); The Morgan Arms, Bow (6.21); The Hanbury, Islington (6.23); The Telegraph, Putney Heath (6.94); The Pig’s Head, Clapham (7.46); The Guildford Arms, Greenwich (8.02).

### Expansion 23: reviewed June 2026 to December 2026 (394 pubs)
The George, Fitzrovia (8.31); Simon’s Kitchen @ The Flowerpot, Wood Street (7.31); Gengelly’s @ Earl Of Derby, Nunhead (8.41); The Union Tavern, Clerkenwell (5.91); The Marquis Cornwallis, Bloomsbury (4.10); The Hunter’s Moon, Chelsea (7.80); Maggie Jones, Kensington (8.08); The Pig’s Ear, Chelsea (6.39); The Tavern On The Hill, Walthamstow (3.25); The Naughty Neighbour @ The Lawrence Arms, Brockley (7.38); The Portland Arms, Norwood Junction (5.39); The Prince Of Wales Feathers, Warren Street (7.75); The Prospect Of Whitby, Wapping (4.20); The Wigmore, Regent Street (8.70); The Chalk, Chelsea (7.85); The Garrison, Bermondsey (7.78); The European, Leyton (6.00); BRIX LDN, Bankside (7.59); Blacklock, City (8.52).

## The end

Every golden potato found, about ten years after he started. Lord Gravy cooks the perfect roast dinner, and waits for the score. James to decide whether Inés is the one giving it.

## Assumed, so shout if any of these are wrong

- **Second visits:** the only places he eats at twice are the seven you really did review twice, because it isn't the same roast.
- **Pop-ups:** they appear on a street for a while, then vanish and turn up somewhere else, so nobody can miss one for good.
- **The calendar's limit:** each release covers events up to a certain date. When a player gets there, it stays that Sunday until the next release.
- **Potato pubs:** outside Camden, a pub needs 8 or more to hide a golden potato, because they come from some of the best roasts.
