# Product Roadmap — Roast Dinners in London

The site already does the hard part: hundreds of reviews, boroughs, tube lines, a stats engine,
and a scoring game. What it's missing is a reason to come back on a
**Wednesday** — not just a Sunday, and a way for the content it already has to surface itself
better. This roadmap isn't only new features: it also covers making existing content easier to
find, SEO, and sharpening features/pages that already exist but are underbaked. Everything below
is scored against four jobs:

- **Acquisition** — brings new visitors in
- **Engagement** — deepens a single visit
- **Retention** — earns a repeat visit
- **Fun** — no metric, just delight
- **Revenue** — turns existing traffic into income

**The Adventures of Lord Gravy** has its own roadmap: [LORD-GRAVY-ROADMAP.md](./LORD-GRAVY-ROADMAP.md).
Its steps don't belong in this file.

## How to read this

Every checkbox is **one pull request** a human can review in about 15 minutes — tick it when that
PR merges. Within a feature, boxes are in merge order. Anything that isn't a code change (content
tagging, a decision) isn't a checkbox: it's a **Blocked by** line linking the GitHub issue that
tracks it. Features with several user-visible steps gate their UI behind a new key in
`FLAG_DEFINITIONS` (`src/lib/featureFlags.ts`, default off), so every PR can merge to `main` on
its own and the feature is switched on via `/flags` once the last box is ticked.

## Now (ship in weeks — reuses existing infra)

Everything here leans on plumbing that already exists: the stats engine behind Roastatistics, the Leaflet map.

### 2. Nearest roast — *Acquisition*
One-tap, geolocation-based "closest great roast to me right now."

- [ ] Haversine distance util + unit tests (pure function, no UI).
- [ ] Component: request geolocation, sort existing post data by distance, render top results.

*Small enough that these two could land as one PR if a reviewer prefers.*

### 3. Richer review snippets — *Acquisition*
`[slug].astro` already emits `Review` JSON-LD with the rating, but `itemReviewed` is just a
`Restaurant` name — no price or location, so Google has less to show in results.

- [x] Add `priceRange` and `address` (borough, London) to the existing `itemReviewed` block from fields the post already fetches, plus a test asserting the JSON-LD output.
- [ ] Add `image` (featured image), `url` (`highlights.website`) and `servesCuisine: "British"` to `itemReviewed`, and `dateModified` on the `Review` (add `modified` to `singlePostBySlug`), plus tests.
- [ ] `BreadcrumbList` JSON-LD (Home → Borough → Review) alongside the `Review` block. `BaseLayout`'s `structuredData` prop takes one object, so emit an `@graph` array; tests for both.

### 4. Embeddable rating badge — *Acquisition*
A small "As rated on Roast Dinners in London — 8.4/10" badge pubs can embed on their own site.
Pairs well with telling the pubs in each year's top 10 that they placed: they share it, which
brings followers and links from other sites.

- [x] One new API route rendering a static SVG per venue slug, plus tests — self-contained, nothing else depends on it.

### 5. Related roasts — *Engagement, Retention*
"You might also like" links at the bottom of every post — same borough, same tube line, or a
similar rating/price band — so a single visit doesn't dead-end after one review.

- [ ] Query: given a post, find 3-5 related posts by shared borough/chain/tube line — pure function + tests, using data already fetched for the boroughs/chains pages.
- [ ] Component rendering the related-posts list on `[slug].astro`.

### 6. Internal search upgrade — *Engagement, Acquisition*
`search.astro` exists but is a plain keyword box — no filters, no sort, no "search within
borough." Improving an existing page rather than building a new one.

- [ ] Extend the existing search query layer to accept a borough/sort param — pure function + tests.
- [ ] Filter/sort controls added to the existing search UI.

### 7. Borough guides — *Acquisition, Fun*
Static, editorial-light "Best Sunday Roasts in [Borough]" landing pages generated from data
that's already there (Roastatistics + League of Roasts), targeting search terms the site can
already answer but doesn't have a dedicated page for.

- [ ] Query: top-N posts per borough by rating/value — pure function + tests, reusing the Roastatistics data layer.
- [ ] Static page template (`/boroughs/[borough]/best.astro` or similar), reusing the existing boroughs page layout and linking into individual post pages.

### 8. Ranked-list structured data on best-of pages — *Acquisition*
The best-of pages (ingredient, area and the yearly top 10) are ranked lists, but nothing tells
Google that. `ItemList` JSON-LD giving each entry's position and review URL makes them eligible
for list-style search results.

- [ ] Pure `buildItemListJsonLd(posts, siteUrl)` + tests, emitted through `BaseLayout`'s existing `structuredData` prop on the 13 `BestPostsList` pages.
- [ ] Same JSON-LD on the 13 `BestRoastLayout` area pages, reusing the builder.
- [ ] Same JSON-LD on the 7 `TubeLinePageLayout` line pages (and any added by item 13), reusing the builder.

### 9. Area best-of pages, same treatment as ingredient pages — *Engagement, Acquisition*
The ingredient pages now have numbered entries, a newsletter panel and follow card mid-list, and
a shared bottom section (PR #753). The 13 `BestRoastLayout` area pages (Soho, Hackney, North
London…) still use their own copy of the list card markup, unnumbered, with the old newsletter box
at the bottom. They keep their "Also worth a try" section and their existing selection
(`fetchTopRatedRoastsByFilter`, min 7.5).

- [ ] Render `topRated` in `BestRoastLayout` with `BestPostsList`: removes the duplicated card markup and adds numbering and mid-list prompts.
- [ ] Make `BestOfBottom`'s link card take its heading and links as props, so area pages link to the other area pages; swap the layout's `<Newsletter />` + `<Comments />` for `BestOfBottom`.

### 10. A real, page-specific `<h1>` on every page — *Acquisition*
Every page's only `<h1>` is the site name in the header (`header.astro:18`). The page's own title
is an `<h2>` in `featured-post-header.astro:26`, so Google reads "Roast Dinners in London" as the
main heading of every review and list. This is the open SEO item in `AUDIT.md` section 4. Nothing
changes visually.

- [ ] Header site name becomes a `<p>` with the same styling, and `FeaturedPostHeader`'s title becomes `<h1>`. Check that pages without `FeaturedPostHeader` (search, archive, boroughs, chains, roastatistics…) render their own `<h1>`, and update tests and `AUDIT.md`.

### 11. Search-intent page titles — *Acquisition*
The homepage `<title>` renders as "Home of Roast Dinners In London | Roast Dinners In London",
which repeats itself and leaves out "Sunday roast". Review titles are the bare post title, but
people search "[pub name] sunday roast". This changes the meta title only, never the on-page
copy.

> **Blocked by** [#772](https://github.com/jamesthemullet/rdldn/issues/772): the wording for the
> homepage title and the review title pattern needs deciding.

- [ ] New homepage `pageTitle` in `index.astro`, plus a test.
- [ ] Review-only `<title>` suffix in `[slug].astro` (posts tagged "Roast Dinner" only, visible headline untouched), plus tests.

### 12. Link reviews to their hub pages — *Acquisition, Engagement*
In the review summary, the tube station and tube lines are plain text and the borough isn't shown
at all. So none of the 300+ reviews link to `/boroughs/*`, the line pages or
`/tube-stations-with-roast-dinner-reviews`, and those are the pages that can rank for "best roast
in Hackney" and similar searches. This complements item 5: that adds related posts, this links
up to the hubs.

- [ ] Shared slug helper mapping a borough or tube line name to its hub URL (`null` when no page exists, e.g. a line without a page), with tests.
- [ ] Add a linked Borough fact to the `[slug].astro` summary, and link each tube line with a page and the tube station.

### 13. Missing tube line pages — *Acquisition*
There are line pages for Bakerloo, Central, Elizabeth, Jubilee, Metropolitan, Piccadilly and
Victoria, but none for the Northern line (the busiest, running through Camden, Kentish Town,
Clapham and Balham), the District line (Fulham, Putney, Richmond) or the Overground (Hackney,
Dalston, Peckham). Each one is a copy of an existing line page with a new station list. The intro
copy comes from WordPress, in Lord Gravy's voice.

The WordPress pages exist: Northern `12933`, District `12935`, Overground `12937`.

- [x] `best-roast-dinners-on-the-northern-line.astro` + test.
- [ ] `best-roast-dinners-on-the-district-line.astro` + test.
- [ ] `best-roast-dinners-on-the-overground.astro` + test (station list may need a decision on which Overground branches to include).

### 24. Builds that survive the blog having a wobble — *Tech debt*
`blog.rdldn.co.uk` sometimes answers with a web page, or drops the connection, and nothing tries again. One
bad reply fails the whole build, or a batch of browser tests, with `Unexpected token '<'` or `fetch failed`.
It failed checks on several Lord Gravy PRs in December 2026, and could fail a real deploy. This gets past short dropouts, not a long outage or a firewall block.

- [ ] Review data: retry a few times with a short pause in `fetchGraphQL` (`src/lib/api.ts`), and say that the blog sent back a web page instead of `Unexpected token '<'`, plus tests.
- [ ] Photos: the same for the ones downloaded during the build. Astro fetches those itself, so they need their own fix.

### 22. Ask readers to support the site — *Revenue*
The site gets ~14k visits a month but its only income is a handful of paid Substack
subscriptions, and nothing on the site mentions that paying is an option. Paid subscribers don't
get extra content — it's a support ask, not a perk — so the copy says that plainly: ad-free,
independent, support it if you find it useful.

- [ ] Support line linking to the paid Substack subscription in the `Newsletter` component (both variants, so it shows on every review and best-of page), plus tests.
- [ ] Same support line in the newsletter popup.

### 23. "Book a table" links — *Revenue*
Readers finish a review wanting to go, but nothing helps them book. A booking-affiliate link on
reviews of bookable venues turns that intent into income without ads.
> **Blocked by** [#776](https://github.com/jamesthemullet/rdldn/issues/776): affiliate account
> approved, and a check of how many reviewed venues are bookable on the chosen platform.

- [ ] Optional booking-URL field read from WordPress for each review, plus tests (nothing renders yet).
- [ ] "Book a table" button on review pages, shown only when the field is set, with `rel="sponsored"` and a disclosure line, plus tests.

## Next (this quarter — moderate new build)

Bigger dishes: new mechanics and a first outbound channel.

### 14. Roast Battle — *Engagement, Fun*
A quick "which roast wins" head-to-head swipe that quietly feeds a crowdsourced Elo ranking.

- [ ] Migration: a `post_elo` table keyed by post slug (posts live in WordPress, not Postgres).
- [ ] Elo update function + unit tests — pure math.
- [ ] Swipe UI component against a stub endpoint, gated behind a new `roastBattle` flag.
- [ ] Vote API route — wires the swipe UI to the Elo update function and `post_elo`.
- [ ] Surface Elo as a sortable column in League of Roasts.

### 15. Roast crews — *Retention, Engagement*
Follow other roast-hunters, compare stats, run a private leaderboard for your group of mates.

- [ ] Migration: a `follows` table (follower/following user IDs).
- [ ] Follow / unfollow API endpoints + tests.
- [ ] "Find people" search UI, gated behind a new `roastCrews` flag.
- [ ] Scoped leaderboard query — visit counts filtered to a user's follows — pure function + tests.
- [ ] Group leaderboard UI, reusing the existing League of Roasts table component.
- [ ] Side-by-side stats comparison view (optional — can ship later independently).

### 16. The Sunday Post — *Retention, Acquisition*
A weekly digest email: new reviews near your wishlist or borough, one
Roast Battle prompt. The site's first outbound channel.

- [ ] **Infra (Mise en place):** wire an email provider — env vars + a `sendTestEmail` utility, no feature logic.
- [ ] Digest content query — new posts near a user's wishlist/borough — pure function + tests.
- [ ] HTML email template for the digest, rendered from sample data + a snapshot test.
- [ ] Opt-in / unsubscribe — a `digestOptIn` column + settings toggle, gated behind a new `sundayPost` flag.
- [ ] Weekly Vercel cron that assembles and sends the digest to opted-in users only.

### 17. Dietary & occasion filters — *Acquisition, Fun*
Filter Search and League of Roasts by veggie/vegan nut roast, gluten-free Yorkshires, kid-friendly.

> **Blocked by** [#632](https://github.com/jamesthemullet/rdldn/issues/632) — existing posts need
> dietary/occasion tags in WordPress before there's anything to filter on.

- [ ] Fetch the new tags in the post GraphQL query and accept a tag param in the Search query layer + tests.
- [ ] Filter UI control on the Search page.
- [ ] Same filter added to League of Roasts, reusing the Search filter component.

### 18. Price history, per venue — *Engagement*
A small sparkline on each post showing how that specific roast's price has moved over time.

- [ ] Query extracting one venue's price points across its posts — pure function + tests. Run it against live data in the PR description: if most venues have fewer than two price points, stop here and drop the rest of this feature.
- [ ] Sparkline component (presentational only, sample data).
- [ ] Wire the sparkline into the post page.

## Later (bigger bets — new infra)

Each needs a kitchen upgrade first, but they're what turns the site from "a list someone
maintains" into "a community that maintains itself."

### 19. Community reviews — *Engagement, Retention*
Users add their own short review and photo alongside the editorial one, moderated before going live.

- [ ] Migration: a `community_reviews` table with a status (`pending` / `approved` / `rejected`).
- [ ] Submission API route — writes a new text review as `pending`, no UI yet.
- [ ] Submission form UI on the post page, posting to the route above, gated behind a new `communityReviews` flag.
- [ ] Admin moderation queue UI — list pending reviews, approve/reject buttons.
- [ ] Render approved community reviews on the post page.
- [ ] **Infra (Mise en place):** photo upload — Vercel Blob storage + a `photoUrl` column, attached to the submission form.

### 20. Wishlist alerts — *Retention*
Opt-in push notification when a wishlisted pub gets a new review.

- [ ] **Infra (Mise en place):** web push setup — service worker registration, VAPID keys in env, and a send utility. No feature logic.
- [ ] Subscription opt-in UI + an endpoint that stores the subscription, gated behind a new `wishlistAlerts` flag.
- [ ] New-review detection — a cron that compares the latest WordPress posts against a last-seen marker in KV and returns new slugs — pure diff function + tests.
- [ ] Send a push to users whose wishlist contains a newly detected slug, reusing the send utility.

### 21. Roast Crawl planner — *Fun, Acquisition*
Extend the Sunday Roast Planner into a shareable, multi-stop itinerary across boroughs or tube stops.

- [ ] Extend the planner's state model from one stop to N stops (data model change inside the existing component, no new UI) + tests.
- [ ] UI for adding / removing / reordering stops, gated behind a new `roastCrawl` flag.
- [ ] Generate and persist a shareable itinerary slug/URL.
- [ ] Read-only page rendering a shared itinerary from that slug.

## Yarn 4 migration — *Tech debt*

Yarn 1 is frozen (security fixes only), and Cloudflare Workers Builds defaults to Yarn 4. Until this
is done, a Cloudflare build needs `"packageManager": "yarn@1.22.22"` to stay on Yarn 1. Migrate the repo.
**Wait until the trial run in croydon-chicken-mile has landed cleanly**, then follow the same steps.

- [ ] Switch to Yarn 4 in one PR: `corepack enable` + `yarn set version stable`; add `.yarnrc.yml` with
  `nodeLinker: node-modules` (not Plug'n'Play); set `packageManager` to the exact Yarn 4 version; replace
  glob `resolutions` keys (`**/pkg` → `pkg`); regenerate `yarn.lock`; in CI run `corepack enable`
  before install and change `--frozen-lockfile` to `--immutable`. The lockfile diff is big but mechanical,
  so keep everything else out of this PR. Check that install, build, lint and tests pass locally and on the
  hosting build.
- [ ] Update docs and scripts for Yarn 4 commands (`yarn upgrade` → `yarn up`, README setup steps).

## Ruled out

- **Roastle** (daily guess-the-score puzzle with streaks and a share grid) — not wanted. Don't re-propose it or any daily-puzzle/streak variant of Guess the Score.
- **Roast Wrapped** (yearly stats recap) — duplicates the existing `/annual-roastatistics` page. Extend that page instead of building a parallel one.

## Mise en place — infrastructure prerequisites

Shared infra that more than one feature leans on, so it isn't built twice:

| Investment | First built in | Unlocks |
| :--- | :--- | :--- |
| **Email provider** | The Sunday Post, step 1 | The Sunday Post digest, and any future lapsed-user win-back. |
| **Web push** | Wishlist alerts, step 1 | Wishlist alerts. |
| **Moderation queue** | Community reviews, steps 1 & 4 | Community reviews, and any future user-submitted content. |
| **Blob storage** | Community reviews, last step | Review photos, and any future user uploads. |

---
*Roast Dinners in London — product roadmap, 1 December 2026*
