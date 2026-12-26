# The Adventures of Lord Gravy: game plan

Status: **confirmed by James on 24 Dec 2026**, and updated the same day after he played the Camden test. What gets built, and when, is in [LORD-GRAVY-ROADMAP.md](../../LORD-GRAVY-ROADMAP.md).

Where this disagrees with `LORD-GRAVY-NOTES.md` or [the earlier draft](./adventures-of-lord-gravy.md), this plan wins. Terms are defined in [GLOSSARY.md](../../GLOSSARY.md).

Items marked **(assumed)** were recommended but not explicitly answered.

## The game

Lord Gravy crosses London, earns money through silly jobs, buys roasts at their real reviewed prices, and follows clues to hidden Golden Roast Potatoes. Silly comes first, and a little offensive is fine.

- **World:** a squashed cartoon London, walkable end to end in about 20 minutes. Trains cost money and take seconds. Popular neighbourhoods get more detail.
- **Baddies:** evil peas, watery gravy, burnt Yorkshire puddings, and parodies such as King Elon and Donald Grump. Fights are quick, silly and in real time, and each baddie has a comic weakness. No gore.
- **Energy:** baddies drain it. Roasts restore all of it and snacks restore a little. At zero, Lord Gravy wakes up on a night bus with a bit less money. Quest progress is never lost.
- **Reputation:** earned through quests and roasts. It gets him into fussier pubs.
- **Time:** it is always Sunday, starting on 18 December 2016. Only eating a roast moves time on, by one Sunday or occasionally two. Seasons and real events come and go, including the pandemic. The calendar never locks a player out of anything.
- **Never the same roast twice:** Lord Gravy eats at each pub once. The only second helpings are places James really reviewed twice.
- **People:** London as it is, with Black, Asian and disabled people, and women, in every crowd and in main roles. Nobody is the punchline for who they are.
- **Money:** each new area brings better-paid work and posher pubs. The dearest roasts are long-term goals.
- **Missions:** some stay local, and the main ones cross the whole city.
- **Getting a table:** walk-in (sometimes full today), reputation needed, or booking only. Blacklock is booking only, a random 1 to 9 Sundays ahead. Otherwise he can eat in almost any order, in any season.
- **Guess the Score:** optional, for bonus cash.
- **Roast Passport:** a stamp for every pub eaten at.
- **Gravy granule dealing:** one quest, on the street.
- **Accomplices (assumed: two or three to start; Dripping Dave is the first):** they join some meals and quests, not all.
- **The wife hunt:** Lord Gravy wants a Spanish or Latin American wife, and is hopeless at finding one. Bad dates, worse advice and terrible dating profiles run through the whole game, and the joke is always on him. It begins in Soho.
- **Ending:** the very last golden potato leads him to her at last, and to one perfect roast. The first release ends with a near miss.
- **No main villain.**

Not included: hunger, XP, strict one roast a day, or choosing another main character (maybe later).

## Golden Roast Potatoes

- Hidden at random among highly rated, open pubs when a new game starts.
- The first is always in Camden, at a random suitable pub.
- Quests and roasts give clues matched to that game's hiding places.
- Eating at the right pub wins the potato, even if the player got there by luck.

## Real pubs

- Every pub in the game is a real, reviewed one. No made-up pubs. Snack stalls are made up, and never named after a real one.
- Jokes about a pub stick to what its review said. Nothing is invented about its staff, hygiene or crimes.
- Jobs inside pubs are harmless slapstick.
- Every pub links to its review.
- Closed pubs serve him normally once, then are boarded up and haunted. They never hide a potato, and the game doesn't claim to know when they closed.
- Pubs are open from the start of the game, at the price in the review, whatever year that was.
- Pop-ups come and go, and turn up in different places **(assumed)**.
- Every pub is made by hand, to the five-point standard in the roadmap.

## Releases

1. **Camden test (private).** Built.
2. **First release:** 51 pubs and 3 potatoes, in seven areas that join up, played a chunk at a time.
3. **Expansions:** about 15 pubs and 1 potato at a time, in the order James reviewed them, up to all 394 places. Existing games carry on.

## The Camden test

| Part | Content |
|---|---|
| Pubs | The Lock Tavern (3.50), The Spread Eagle (7.19), The Enterprise (7.60), The Lord Southampton (8.36); one is fully booked |
| Job | Collecting glasses in The Enterprise, dodging punters |
| Quest | Dealing gravy granules on the street without the Gravy Standards Officer noticing |
| Baddies | Evil peas, watery gravy, King Elon |
| People | One accomplice. No love interest yet |
| Prize | One Golden Roast Potato |

Before building anything beyond Camden:

- It runs smoothly on James's phone.
- James finishes it without anything being explained.
- It makes James laugh out loud at least three times.

## How it is built

- Three.js, low-poly 3D, with a fixed tilted camera. Models are made in code to keep downloads small.
- Game rules in TypeScript, separate from the graphics so they can be tested.
- Lives at `/games/lord-gravy`. The game code loads only on that page.
- Phones: thumb joystick, a "talk or use" button and a "ladle" button. Computers: keyboard. Mini-games use the same controls.
- Saves automatically in the browser, one game at a time. Account saves come later.
- Claude drafts dialogue in the voice of the reviews. It sits in its own files, and James reads it before it goes live.

## Still to check

- That the Camden pubs are still open. Prices come from the reviews: The Lock Tavern £23, The Spread Eagle £16, The Lord Southampton £24.
- The Enterprise stopped doing roasts in 2018, according to its review, so it is where Lord Gravy works. It sells no roast and can't hide a potato.
