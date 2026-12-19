# The Adventures of Lord Gravy (draft idea)

Status: **draft, parked until the new year.** This is the favourite of the two game ideas so far; the other is [Gravy Run](./gravy-run.md).

## The idea

A top-down action-adventure through London. You play Lord Gravy, hunting for the best roast dinners and surviving the worst.

- **London is the world.** Boroughs are areas, and tube stations become fast travel as you unlock them.
- **The best roasts are the rewards.** You reach them, sit down, and get the real score and review quotes.
- **The worst roasts are dungeons.** Each one is themed on what went wrong, with a boss at the end.
- **The reviews are the script.** Characters quote the real reviews, and running jokes from the blog turn up as recurring characters.

Make it its own game: no characters, items or look borrowed from any existing series.

## Prototype so far (claude.ai artifact, 19 Dec 2026)

**Camden:** https://claude.ai/artifact/SPX1MYikhG3TQGWyGu7ELP (private). It's a single HTML file of about 57 KB, drawn in code with no images or sound.

- **Start:** Camden Town. The Northern line is stuck at a red signal, so you walk.
- **The block:** the canal gate is locked, and The Lock Tavern (3.50) has the key.
- **The dungeon:** The Lock Tavern has four rooms (the bar, the kitchen, the pass, the carvery):
  - watery-gravy puddles
  - raw potato wedges that charge at you
  - packet Yorkshires that fire burnt crumbs
  - a boss, the £23 Sirloin
- **Friendly pubs:** The Spread Eagle (7.19) heals you, and The Enterprise (7.60) gives one more Yorkshire.
- **The goal:** The Lord Southampton (8.36). It ends with the "massive gravy boat" and "It banged".
- **Along the way:** peas in the market and on Primrose Hill, aggressive joggers on the towpath, an Arsenal fan, and a market trader selling peas.
- **Health and weapon:** your health is Yorkshire puddings, and your only weapon is a ladle.

### Feedback from the first play

- **Loved:** the quirky bits, like the pea phobia and the Arsenal fans. The real game needs lots more of these.
- **The boss is too hard.** Fixes: fewer fat globs in the spread, a clearer warning before it fires, health drops during the fight, and the ladle gets stronger as you level up (below).
- **Wanted:** XP, new weapons, "and stuff like that".

## Progression: XP, levels, kit

### XP ("gravy points")

You earn XP from:
- defeating enemies (peas give almost nothing, bosses give a lot)
- visiting a reviewed pub for the first time
- finishing a dungeon
- side quests from characters
- finding secrets

Levelling up gives you:
- more Yorkshires (health)
- a stronger ladle
- a faster swing

You also get a **title** at each level, for example Gravy Novice → Roastie Apprentice → Yorkshire Knight → Lord of the Gravy Boat.

The XP curve should let you grind a bit if a boss is too hard, so nobody is stuck for good.

### Weapons and tools

Each one should also open up new parts of the map or solve puzzles, not just do more damage.

| Item | What it does | How it opens the map |
|---|---|---|
| Ladle (starting weapon) | Short melee swing | |
| Carving knife | Longer reach and combos | Cuts through overgrown paths |
| Gravy boat | Pours a stream of gravy; slows enemies and makes soggy enemies soggier | Fills dry channels, and "un-waters" watery-gravy enemies |
| Pepper grinder | Stuns a group of enemies | |
| Horseradish | Fire damage | Lights the dark rooms of a pub |
| Carvery tongs | Grabs and throws objects | Moves blocks, and pulls you across gaps |
| Crackling shield | Blocks projectiles | |
| Oven gloves | Resist heat lamps | Lets you through heat-lamp corridors |

### Other kit

- **Consumables:** Yorkshires (heal), pigs in blankets (heal more), extra gravy (a temporary attack boost).
- **Shop:** gravy drops are the currency, spent at market stalls and pub bars on consumables and upgrades.
- **Cosmetics:** crowns and capes for Lord Gravy, unlocked by finishing boroughs.

## The quirky bits (the real game needs lots)

These come from the blog's own running jokes. To find them, mine the reviews for recurring characters and situations: they become characters, enemies and collectibles. Examples from the prototype and the reviews so far:

- **Peas:** a recurring enemy, and Lord Gravy's nemesis. Pea traders, a "diplomatic incident" when peas show up on the plate.
- **The accomplice:** a companion with their own opinions and scores ("couldn't be bothered to think of a decimal").
- **Fans in pubs:** Arsenal fans, "Don't order the beef, mate".
- **Aggressive joggers** on the canal.
- **Northern line delays** as a story device.
- **Running bits from particular reviews:** King Elon at the Prospect of Whitby, the dog show at the Larkshall, the "thimble of extra gravy", heat lamps, "watery gravy and roast potatoes cooked the previous day" at Young's pubs.

### Lord Gravy's notebook

A collectible: one entry for each pub you visit, holding that review's best line, with a link to read the full review. This is the main hook back into the site.

## How it could grow

- **One area at a time:** Camden first, then other boroughs. Each area has a few good pubs, one dungeon and one boss, built from that area's best and worst reviews.
- **New reviews keep adding content.** A new review can add a pub to the map, which gives people a reason to come back. No daily-streak mechanics (Roastle is ruled out).
- **Bosses come from the worst reviews in each area**, built from what went wrong.
- **Content pipeline:** read each of the ~399 reviews once (with an LLM or by hand), and store:
  - verdicts for each part of the plate
  - the best quotes
  - recurring jokes and characters
  - setting details

  Build areas from that data, rather than keyword matching at runtime.

## Constraints

- **Keep it light.** CDN bandwidth is why the site is on the paid Vercel plan, so keep it drawn in code or with a tiny sprite sheet, and only load it on its own page (`/games/...`) as a client-only Astro island.
- **Link back to the reviews.** Every pub in the game links to its review (`https://rdldn.co.uk/{slug}/`).
- **Mobile matters.** It needs a touch d-pad and buttons from day one.
- **GraphQL queries must be multi-line.** The blog's firewall returns a 403 for some minified query bodies.
