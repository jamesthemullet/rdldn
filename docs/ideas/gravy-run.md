# Gravy Run (draft idea)

Status: **draft, parked until the new year.** Needs a lot more fleshing out before anything is built in this repo. See also the [Adventures of Lord Gravy](./adventures-of-lord-gravy.md) adventure-game idea, which is currently the favourite.

## The idea

A small platform game on the site. You play a roast potato rolling across London to reach the pub before the kitchen closes. You dodge peas and the things that ruin a roast, and collect gravy and power-ups along the way.

The hook: **every level is built from a real review.** What the reviewer loathed gets in your way, what they loved helps you, and the level ends at that pub with its real score and a link to the review.

There are about 399 roast reviews, so there are about 399 possible levels.

## Prototypes so far (claude.ai artifacts, 19 Dec 2026)

- **Gravy Run v1** (three handmade levels: Camden Lock, The Underground, South Bank): https://claude.ai/artifact/NgoxzJkUhA2ssMgkZnk5FJ. This one is shared publicly.
- **Gravy Run: review levels** (eight levels built from real reviews, five picked at random): https://claude.ai/artifact/WZEgMtzPwCtYi2VStxxqGG. This one is private.

Both are single HTML files with everything drawn in code: no images, no audio, about 60 KB. Neither has been properly playtested yet.

## How a review becomes a level (current prototype)

The review data comes from the blog's GraphQL: rating, area, borough, tube station and line, meat, price, loved/loathed highlights, and the post `content`.

1. **The plate becomes the route.** The post body is split into paragraphs. The paragraph that opens with each item (carrots, parsnips, greens, cauli cheese, roast potatoes, Yorkshire, stuffing, meat, gravy) gets a good, bad or so-so verdict from keyword counts. Each item becomes a section of the level, in the order the review gets to it, with a signpost that shows the reviewer's line.

   | Item | Loathed | Loved |
   |---|---|---|
   | Carrots / parsnips | Rock-hard spikes | Bonus gravy |
   | Greens / cauli | Slippery puddles | Bonus gravy |
   | Roast potatoes | Soggy potatoes (slow you down) | Crispy roastie: extra life |
   | Yorkshire | Heat lamps (if mentioned), otherwise extra peas | Double jump and glide |
   | Meat / stuffing | Bridge that crumbles under you | "Star of the show": +250, up high |
   | Gravy | Slippery puddles, fewer gravy drops | Gravy boat: blocks one hit |

2. **The pub becomes set pieces.**
   - A queue to get in: hop across people's heads.
   - Dogs: bounce on them, but don't run into them.
   - "Haunted": a ghost.
   - Stairs: a staircase.
   - Rain: rain.
   - Slow service: less time on the clock.
3. **The rating sets the difficulty.** Worse scores mean longer levels and more peas. Prospect of Whitby (4.20) is a long slog, while The Larkshall (8.72) is short.
4. **The area sets the theme** (Central: Underground, North: market, South: river, East: warehouses, West: leafy terraces). The tube line colours the trains and boats.
5. **The same pub always makes the same level:** the generator is seeded from the slug.

### Known problems with the extraction

- Keyword sentiment gets sarcasm wrong. At The Laundry, "I lied… and said it was 'good'" turned watery gravy into "loved".
- Quotes sometimes come from a neighbouring sentence: Hat & Feathers' potato quote is about the chicken.
- Throwaway mentions trigger set pieces: "next week's Halloween special" briefly gave Elliot's a ghost.
- **Better approach for all ~399 reviews:** read each review properly once (with an LLM or by hand), store the structured result (items, verdicts, best quote, setting features), and generate levels from that instead of from keywords.

## Needs fleshing out

- **Much stronger theming for each level.** At the moment there are only five area themes. Each pub should feel like itself: riverside pubs, beer gardens, Victorian boozers, gastropubs, smokehouses, the pub's own landmarks and tube station, the season or time of year of the visit, and running jokes from the review (King Elon at the Prospect, the dog show at the Larkshall).
- **Bosses.** For example the Carvery Machine, or a "worst roast of the year" boss.
- **More hazards and rewards** tied to things that come up a lot in reviews: heat lamps, thimbles of gravy, hidden peas, carvery queues, price shocks.
- **Choosing a level** when there are about 399: by borough, area, tube line, score, meat, or "near me".
- **Feel and difficulty tuning** after real playtesting, including touch controls on mobile.
- **Site integration:** a `/games/gravy-run` page as a client-only Astro island in plain TypeScript, with no game engine. Each level links to its review (`https://rdldn.co.uk/{slug}/`, apex domain). Level data would be built at build time from the GraphQL.
- **Retention without daily streaks** (no Roastle-style mechanics): per-level best scores, optional leaderboards with Clerk + Neon, unlockable potato skins, and a shareable end card ("I made it to The X in 1:12").

## Constraints

- **Keep it light.** CDN bandwidth is why the site is on the paid Vercel plan, so the game should stay asset-free or close to it and only load on its own page.
- **No daily-streak or guess-the-score mechanics** (Roastle is ruled out).
- **GraphQL queries must be multi-line.** The blog's firewall returns a 403 for some minified query bodies.
