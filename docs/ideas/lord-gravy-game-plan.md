# The Adventures of Lord Gravy: game plan

Status: **confirmed by James on 24 Dec 2026.** The Camden test is being built.

Where this disagrees with `LORD-GRAVY-NOTES.md` or [the earlier draft](./adventures-of-lord-gravy.md), this plan wins. Terms are defined in [GLOSSARY.md](../../GLOSSARY.md).

Items marked **(assumed)** were recommended but not explicitly answered.

## The game

Lord Gravy crosses London, earns money through silly jobs, buys roasts at their real reviewed prices, and follows clues to hidden Golden Roast Potatoes. Silly comes first, and a little offensive is fine.

- **World:** a squashed cartoon London, walkable end to end in about 20 minutes. Trains cost money and take seconds. Popular neighbourhoods get more detail.
- **Baddies:** evil peas, watery gravy, burnt Yorkshire puddings, and parodies such as King Elon and Donald Grump. Fights are quick, silly and in real time, and each baddie has a comic weakness. No gore.
- **Energy:** baddies drain it and roasts restore it. At zero, Lord Gravy wakes up on a night bus with a bit less money. Quest progress is never lost.
- **Reputation:** earned through quests and roasts. It gets him into fussier pubs.
- **Time (assumed):** it is always Sunday. Sleeping brings another Sunday. A day is about 10 minutes, with no penalty for wasting one.
- **Getting a table:** walk-in (sometimes full today), reputation needed, or booking only. Blacklock is booking only.
- **Guess the Score:** optional, for bonus cash.
- **Roast Passport:** a stamp for every pub eaten at.
- **Gravy granule dealing:** one quest, on the street.
- **Accomplices (assumed: two or three to start; Dripping Dave is the first):** they join some meals and quests, not all.
- **Love story (details assumed):** a glamorous, sharp-tongued Spanish woman who thinks roasts are a crime against food. Flirty, not explicit. She arrives after the Camden test.
- **Ending (assumed):** finding every available potato leads to one perfect roast cooked for her. Her score is never quite a 10.
- **No main villain.**

Not included: hunger, XP, strict one roast a day, or choosing another main character (maybe later).

## Golden Roast Potatoes

- Hidden at random among highly rated, open pubs when a new game starts.
- The first is always in Camden, at a random suitable pub.
- Quests and roasts give clues matched to that game's hiding places.
- Eating at the right pub wins the potato, even if the player got there by luck.

## Real pubs

- Every pub in the game is a real, reviewed one. No made-up pubs.
- Jokes about a pub stick to what its review said. Nothing is invented about its staff, hygiene or crimes.
- Jobs inside pubs are harmless slapstick.
- Every pub links to its review.
- Closed pubs become haunted versions and never hide a potato **(assumed)**.

## Releases

1. **Camden test (private).**
2. **First release:** 45 pubs, 3 potatoes. Pubs spread across London, with a mix of scores **(assumed)**.
3. **Expansions:** 15 pubs and 1 potato at a time, up to all 401 reviews. That is 24 expansions and 27 potatoes. Existing games carry on, and the new potato is hidden in the new batch **(assumed)**.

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
- Which 45 pubs to propose, and how many score highly enough to hide a potato.
