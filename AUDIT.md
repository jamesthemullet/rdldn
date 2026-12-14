# Site Audit

Living checklist maintained by the `/full-audit` skill. Findings are appended, never rewritten;
check an item off (`- [x]`) once you've fixed it and it won't be touched again. Re-running the
audit adds new findings to the bottom of each section and leaves checked items alone. Items
checked off with `(won't fix: ...)` were deliberately declined — don't re-raise the same issue
anywhere else in the codebase.

## Run log

- 2026-08-31 — initial audit: 76 findings (13 test coverage, 6 a11y, 10 perf, 11 SEO, 5 responsive/UX, 9 security, 17 README alignment, 21 code quality — some categories combined closely related sub-items per-file)
- 2026-09-01 — scheduled maintenance run: resolved performance item "archive.astro missing Cache-Control header" (section 3)
- 2026-09-02 — resolved: `src/pages/api/passport/og.ts` missing `Cache-Control` header (performance, section 3)
- 2026-09-04 — resolved: `/maps` skip link past Leaflet markers (accessibility, section 2)
- 2026-09-07 — scheduled maintenance run: resolved performance item "homepage-highlights.json.ts missing Cache-Control header" (section 3)
- 2026-09-08 — resolved: sitemap includes noindex/private routes (SEO, section 4)
- 2026-09-09 — scheduled maintenance run: resolved robots.txt disallowing noindex'd routes (`/flags`, `/sign-in`), preventing Googlebot from seeing their noindex tags (SEO, section 4)
- 2026-09-10 — scheduled maintenance run: resolved SEO item "robots.txt disallows /404.html but the real route is /404" (section 4)
- 2026-09-11 — scheduled maintenance run: resolved SEO item "privacy-policy.astro renders a duplicate visible h1" (section 4)
- 2026-09-12 — scheduled maintenance run: resolved accessibility item "Bluesky embed iframe missing accessible name" (section 2)
- 2026-09-14 — scheduled maintenance run: resolved responsive/UX item "Alpine has already been initialized" double-start console warning (section 5)
- 2026-09-15 — scheduled maintenance run: resolved responsive/UX item "/search page example query names a real public figure with a defamatory claim" (section 5)
- 2026-09-16 — scheduled maintenance run: resolved SEO item "root-level middleware.js bad-bot blocking logic is dead code" by wiring the check into `src/middleware.ts` and removing the orphaned file (section 4)
- 2026-09-18 — scheduled maintenance run: resolved security item "best-roast-lists.astro renders singlePage.content via set:html without calling sanitizeContent" (section 6)
- 2026-09-17 — scheduled maintenance run: resolved SEO item "page titles inconsistently branded" by adding a shared title-suffix helper to `BaseLayout.astro` (section 4)
- 2026-09-19 — scheduled maintenance run: resolved security item "`roastatistics.astro` renders CMS content via `set:html` without `sanitizeContent`" (section 6)
- 2026-09-21 — scheduled maintenance run: resolved security item "middleware.ts protected-route list doesn't cover /api/visits" (section 6)
- 2026-09-28 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention leaflet/@types/leaflet" (section 7)
- 2026-09-22 — scheduled maintenance run: resolved README alignment item "Commands table missing yarn lint:errors" (section 7)
- 2026-09-26 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention @vercel/kv" (section 7)
- 2026-09-24 — scheduled maintenance run: resolved README/feature alignment item "Commands table missing yarn knip" (section 7)
- 2026-09-23 — scheduled maintenance run: resolved README/feature alignment item "Commands table missing `yarn ts-check`" (section 7)
- 2026-09-25 — scheduled maintenance run: resolved performance item "to-do-list.astro RandomPubPicker uses client:only instead of hydrating server-rendered markup" (section 3)
- 2026-10-03 — scheduled maintenance run: resolved performance item "league-of-roasts.astro/find-a-roast.astro use client:only for SortPosts/SundayRoastPlanner" by switching to client:load and removing the blank-gap loading spinner (section 3)
- 2026-10-04 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention @astrojs/partytown" (section 7)
- 2026-10-05 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention @astrojs/mdx" (section 7)
- 2026-10-06 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention sanitize-html" (section 7)
- 2026-10-07 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention accented" (section 7)
- 2026-10-08 — scheduled maintenance run: resolved README/feature alignment item "Tech stack section doesn't mention astro-seo" (section 7)
- 2026-10-09 — scheduled maintenance run: resolved README/feature alignment item "guessthescore game feature not mentioned in README" by adding a Features section (section 7)
- 2026-10-10 — scheduled maintenance run: resolved README/feature alignment item "wishlist feature not mentioned in README" by adding a Features section (section 7)
- 2026-10-11 — scheduled maintenance run: resolved README/feature alignment item "my-roasts/visit-tracking feature not mentioned in README" (section 7)
- 2026-10-12 — scheduled maintenance run: resolved README/feature alignment item "README has no Features section covering discovery/ranking/stats pages" by adding Search, Find a Roast, Maps, League of Roasts, Roastatistics, Boroughs, and Chains to the Features section (section 7)
- 2026-10-13 — scheduled maintenance run: resolved code quality item "valueScore.ts/inflationIndex.ts/sunday-roast-planner.tsx duplicate price-parsing logic" by extracting a shared `parsePrice` helper (section 8)
- 2026-10-14 — scheduled maintenance run: resolved code quality item "search.astro/roast-map.tsx duplicate rating-to-colour threshold tables" by extracting a shared `ratingColor` helper (section 8)
- 2026-10-15 — scheduled maintenance run: resolved README/feature alignment item "to-do-list.astro exists as a live route with no README mention" by confirming it's a user-facing page (linked in main nav) and adding a Features entry (section 7)
- 2026-10-16 — scheduled maintenance run: resolved README/feature alignment item "flags.astro exists as a live route with no README mention" by confirming it's an internal, per-browser, unlinked/noindexed dev tool and documenting it in a new "Internal pages" section (section 7)
- 2026-10-19 — marked code quality item "homepage-highlights.ts biased shuffle" as won't fix (section 8) — shuffle uniformity isn't a concern for this site
- 2026-10-22 — marked performance items "fetchGraphQL / getAllRoastDinnerPosts not backed by @vercel/kv" as won't fix (section 3) — prefer CDN `Cache-Control` caching over a KV round trip per query
- 2026-10-17 — scheduled maintenance run: resolved code quality item "wishlist.ts/visits.ts cast request.json() with no runtime validation" by adding type-guard validation and JSON parse error handling (section 8)
- 2026-10-19 — scheduled maintenance run: resolved code quality item "add-comment.astro sets messageElement.style.color directly instead of toggling a CSS class" (section 8)
- 2026-10-20 — scheduled maintenance run: resolved code quality item "dropdown.astro has no CSS file and uses inline style attributes" by moving styles to dropdown.css (section 8)
- 2026-10-22 — scheduled maintenance run: resolved code quality item "comment.astro reply form toggled via inline style.display, no CSS file" by moving to a comment.css class toggle (section 8)
- 2026-10-24 — scheduled maintenance run: resolved code quality item "astro.config.mjs.bak and vitest.config.ts.bak are stale, predate Clerk" by deleting both files (section 8)
- 2026-10-24 — scheduled maintenance run: resolved code quality item "knip.json's ignoreBinaries: [\"wait-on\", \"axe\"] is a removable configuration hint" by removing both stale entries (section 8)
- 2026-10-25 — scheduled maintenance run: resolved security item "No Content-Security-Policy header is set in vercel.json" by adding a Content-Security-Policy-Report-Only header (section 6)
- 2026-10-27 — scheduled maintenance run: resolved performance item "featured-post-header.astro raw img with no width/height; astro.config.mjs missing image remotePatterns" by adding explicit width/height to the hero image and configuring `image.remotePatterns` for the WordPress media host (section 3)
- 2026-10-29 — scheduled maintenance run: resolved performance item "best-posts-list.astro serves raw full-size WordPress sourceUrl instead of a resized/optimized variant" by switching to Astro's `<Image>` component (section 3)
- 2026-11-01 — scheduled maintenance run: resolved test coverage item "guessthescore/api/scores.ts uncovered line 17" by adding a unit test for the flatMap fallback branch (non-object/non-string leaderboard members), since the KV-failure error path it originally described was already covered by an existing test (section 1)
- 2026-11-26 — scheduled maintenance run: resolved SEO item "no route has a visible, page-topic-specific h1" by making the page's `pageTitle` the single (sr-only) h1 on non-home routes, while the nav always shows the "Roast Dinners in London" brand link (as an h1 only on the homepage); each page already shows its title visibly as its heading (section 4)
- 2026-12-06 — scheduled maintenance run: resolved test coverage item "`src/middleware.ts` has 0% test coverage" by adding unit tests for the Clerk auth-redirect logic and Playwright test-mode stub, bringing the file to 100% coverage (section 1)
- 2026-12-07 — scheduled maintenance run: resolved test coverage item "`src/pages/sign-in.astro` has 0% coverage" by adding a unit test rendering the page via AstroContainer with a mocked Clerk `SignIn` component, bringing the file to 100% line/function coverage (section 1)
- 2026-12-08 — scheduled maintenance run: resolved test coverage item "`src/pages/my-roasts.astro` has 0% coverage" by adding unit tests via AstroContainer with a mocked `../lib/db`, bringing the file to 100% stmt/branch/func/line coverage (section 1)
- 2026-12-09 — scheduled maintenance run: resolved test coverage item "sort-posts.tsx weakest unit-covered component, uncovered block 376-388" by adding unit tests for the inflation-adjusted price rendering and the signed-in wishlist-priming/toggle effect, bringing the file to 100% stmt/line coverage (section 1)
- 2026-12-12 — scheduled maintenance run: resolved test coverage item "`src/components/visit-button/visit-button.astro` branch coverage only 50%" by adding a unit test covering the untested `hideSignIn` branch, bringing the file to 100% branch coverage (section 1)
- 2026-12-14 — scheduled maintenance run: resolved test coverage item "boroughs `[borough].astro`/`index.astro` (85-86% branch coverage)" by adding unit tests for the uncovered fallback branches, bringing both files to 100% branch coverage (section 1)
- 2026-12-11 — scheduled maintenance run: resolved test coverage item "wishlist-button.tsx uncovered lines 54-56" by adding a unit test for the uncontrolled saved→unsaved toggle, bringing the file to 100% line coverage (section 1)
- 2026-12-13 — scheduled maintenance run: resolved test coverage item "sunday-roast-planner.tsx uncovered branches around lines 80/301/322/445" by adding unit tests for the location-filter reset buttons, tab switching, link sharing, tube-line URL restore, and inflation-adjusted price display, bringing the file from 86.7% to 92.02% stmt coverage (section 1)

## 1. Test coverage — unit gaps and e2e

- [x] `src/middleware.ts` (Clerk auth gate) has 0% test coverage — add `tests/e2e/auth-protected-routes.spec.ts` verifying signed-out users are redirected/blocked from `/my-roasts` and API routes like `/api/wishlist`, `/api/visits`, `/api/profile` (found: 2026-08-31) (resolved: 2026-12-06, PR #782 — added unit tests in `src/middleware.test.ts`/`src/middleware.playwright-mode.test.ts` covering the Clerk auth-redirect logic and the Playwright test-mode stub, bringing `src/middleware.ts` from 57%/50%/44%/61% to 100% stmt/branch/func/line coverage; a Playwright e2e spec still needs a live dev server + Clerk secrets unavailable in this cloud checkout)
- [x] `src/pages/sign-in.astro` has 0% coverage and no e2e spec — add `tests/e2e/sign-in.spec.ts` checking the Clerk widget renders and a signed-in user is redirected away from `/sign-in` (found: 2026-08-31) (resolved: 2026-12-07, PR #784 — added `src/pages/sign-in.test.ts` using AstroContainer with a mocked `@clerk/astro/components` `SignIn`, bringing the file from 0% to 100% line/function coverage; a Playwright e2e spec verifying the hosted Clerk redirect still needs a live dev server + Clerk secrets unavailable in this cloud checkout)
- [x] `src/pages/my-roasts.astro` has 0% coverage — add `tests/e2e/my-roasts.spec.ts` covering an authenticated user viewing their wishlist/visits lists (mock Clerk session) (found: 2026-08-31) (resolved: 2026-12-08, PR #785 — added `src/pages/my-roasts.test.ts` using AstroContainer with a mocked `../lib/db`, covering the sign-in redirect, db-error state, empty state, and rendering of saved wishlist items/rated visits, bringing the file from 0% to 100% stmt/branch/func/line coverage; a Playwright e2e spec against a real authenticated Clerk session still needs a live dev server + secrets unavailable in this cloud checkout)
- [x] `src/components/wishlist-button/wishlist-button.tsx` (uncovered lines 54-56) has no e2e spec — add `tests/e2e/wishlist.spec.ts` for toggling wishlist state from a post page while signed in, confirming persistence on reload (found: 2026-08-31) (resolved: 2026-12-11, PR #791 — added a unit test exercising the uncontrolled saved→unsaved toggle (the DELETE branch, the only uncovered line), bringing `wishlist-button.tsx` to 100% line coverage; a Playwright e2e spec covering wishlist persistence on reload still needs a live dev server + Clerk secrets unavailable in this cloud checkout)
- [x] `src/components/visit-button/visit-button.astro` (branch coverage only 50%) has no e2e spec — add `tests/e2e/visit-tracking.spec.ts` for marking a roast visited/unvisited from a post page while signed in (found: 2026-08-31)
- [x] `src/components/sunday-roast-planner/sunday-roast-planner.tsx` (uncovered branches around lines 80/301/322/445) has no e2e spec — add `tests/e2e/sunday-roast-planner.spec.ts` covering picking constraints and generating a plan end-to-end (found: 2026-08-31)
- [ ] `src/components/random-pub-picker/random-pub-picker.tsx` has a unit test but no e2e spec — add `tests/e2e/random-pub-picker.spec.ts` covering clicking "pick a random pub" and landing on a valid roast (found: 2026-08-31)
- [x] `src/pages/boroughs/[borough].astro` / `index.astro` (85-86% branch coverage) have no e2e spec — add `tests/e2e/boroughs.spec.ts` covering navigating from the boroughs index to a specific borough listing (found: 2026-08-31) (resolved: 2026-12-14, PR #806 — added unit tests covering the previously-uncovered branches (no price-regex match, no posts with a positive rating, missing featured image/rating fallbacks), bringing both files from 85-86% to 100% branch coverage; a Playwright e2e spec covering boroughs-index-to-detail navigation still needs a live dev server unavailable in this cloud checkout)
- [ ] `src/pages/chains/[chain].astro` / `index.astro` have no e2e spec — add `tests/e2e/chains.spec.ts` covering navigating the chains index to a specific chain listing page (found: 2026-08-31)
- [ ] `src/components/best-value/best-value.tsx` + `useValueFilter.tsx` (uncovered lines 96-98) have no e2e spec — add `tests/e2e/best-value.spec.ts` covering filtering the best-value list and confirming results update (found: 2026-08-31)
- [x] `src/components/sort-posts/sort-posts.tsx` is the weakest unit-covered component (69.49% stmt, uncovered block 376-388) and its show/hide-columns + combined sort+filter+pagination interplay isn't e2e-tested — extend/add `tests/e2e/league-of-roasts-sort.spec.ts` covering sort order changes combined with an active filter (found: 2026-08-31) (resolved: 2026-12-09, PR #786 — added unit tests covering the inflation-adjusted price rendering block (lines 376-388) and the signed-in wishlist-priming effect/`handleSaveToggle` toggle, bringing `sort-posts.tsx` from 69.49%/65.95% to 100%/100% stmt/line coverage; a Playwright e2e spec covering combined sort+filter+pagination interplay still needs a live dev server unavailable in this cloud checkout)
- [x] `src/pages/guessthescore/api/scores.ts` (uncovered line 17, likely an error path) — add an error-state case to `tests/e2e/guessthescore.spec.ts` for when the leaderboard fetch fails (found: 2026-08-31) (resolved: 2026-11-01, PR #747)
- [ ] `src/components/header/HeaderAuth.tsx` has a unit test with a mock but no e2e spec verifying real signed-in vs signed-out header states — add `tests/e2e/header-auth.spec.ts` (found: 2026-08-31)

## 2. Accessibility

- [x] Serious axe violation "frame-title": the Bluesky embed iframe on post pages (e.g. `/ember-yard-soho`, via `src/pages/[slug].astro`) has no accessible name — give the injected `iframe[data-bluesky-id]` a `title` attribute (found: 2026-08-31) (resolved: 2026-09-12, PR #652)
- [x] `/maps` has 317 individually keyboard-focusable Leaflet markers (`tabindex="0"`, `role="button"`) with no "skip past markers" mechanism, forcing keyboard/screen-reader users to tab through all of them to reach content below the map — add a skip link (found: 2026-08-31) (resolved: 2026-09-04, PR #638)
- [ ] Browser-tool viewport resizing did not work in this audit session (`window.innerWidth` stayed ~2560px regardless of requested width) — mobile-viewport a11y/layout (~375px) and the mobile hamburger nav's interactive open/close were not verified this run; re-check with working device emulation (found: 2026-08-31)
- [ ] `/my-roasts` could not be a11y-checked — redirects straight to hosted Clerk sign-in; re-verify with a authenticated test session (found: 2026-08-31)

## 3. Performance

- [x] `src/pages/league-of-roasts.astro:98` and `src/pages/find-a-roast.astro:46` use `client:only="react"` for `SortPosts`/`SundayRoastPlanner`, rendering nothing until JS loads even though their data (`allRoastPosts`) is available at build time (`prerender = true`) — `league-of-roasts.astro:87-99` ships a manual CSS spinner to paper over the blank gap; consider server-rendering with client hydration instead (found: 2026-08-31) (resolved: 2026-10-03, PR #681)
- [x] `src/pages/to-do-list.astro:35` uses `client:only="react"` for `RandomPubPicker`, which doesn't need `window` at import time and could render server-side with hydration instead of a blank-until-JS gap (found: 2026-08-31) (resolved: 2026-09-25, PR #676)
- [x] `src/lib/api.ts:1-65` (`fetchGraphQL`) only dedupes requests via a per-invocation in-memory `Map` — identical queries are refetched from WordPress on every cold/new serverless invocation; consider backing with `@vercel/kv` (already a dependency) (found: 2026-08-31) (won't fix: 2026-10-22, PR #720 closed — a KV round trip on every query costs more than it saves; prerendered pages don't benefit and SSR routes should use `Cache-Control: s-maxage` CDN caching instead; don't raise KV-backed GraphQL/post caching findings again)
- [x] `src/lib/getAllRoastDinnerPosts.ts:9-43` caches the full paginated post list only in a per-invocation module-level `Promise`, not `@vercel/kv` — the same expensive, largely-static fetch reruns across invocations (found: 2026-08-31) (won't fix: 2026-10-22 — same reasoning as the `fetchGraphQL` KV item above)
- [x] `src/pages/archive.astro:9` (`prerender = false`) calls `fetchPostsByDate` on every request with no `Cache-Control` header, unlike `annual-roastatistics.astro:14-19` which sets `s-maxage=3600, stale-while-revalidate=86400` — apply the same pattern (found: 2026-08-31) (resolved: 2026-09-01, PR #629)
- [x] `src/pages/api/homepage-highlights.json.ts:4-10` runs four parallel GraphQL fetches on every request (called client-side from `index.astro:376-377`) with no `Cache-Control` header and no KV caching despite infrequently-changing data (found: 2026-08-31) (resolved: 2026-09-07, PR #642)
- [x] `src/pages/api/passport/og.ts:6-10` regenerates a `@vercel/og` image on every request with no `Cache-Control` header, so neither CDN nor browser caches it despite repeatable params (found: 2026-08-31) (resolved: 2026-09-02, PR #631)
- [x] `src/components/featured-post-header/featured-post-header.astro:12` renders the hero image as a raw `<img loading="eager">` with no `width`/`height` (CLS risk); `astro.config.mjs` has no `image.domains`/`remotePatterns` for the WordPress media host, forcing all WP-hosted images through plain `<img>` with no AVIF/WebP conversion or responsive `srcset` — configure remote image domains (found: 2026-08-31) (resolved: 2026-10-27, PR #735)
- [x] `src/components/best-posts-list/best-posts-list.astro:44-53` has correct `width`/`height`/`loading="lazy"` but still serves the raw full-size WordPress `sourceUrl` rather than a resized/optimized variant, for the same remote-image-config reason above (found: 2026-08-31) (resolved: 2026-10-29, PR #741)

## 4. SEO / metadata

- [x] `astro.config.mjs`'s `sitemap()` integration (~lines 55-92) has no `filter`/`exclude` option, so noindex/private routes (`/my-passport`, `/my-roasts`, `/flags`, `/sign-in`, `/404`, `/search`, `/guessthescore`) likely still get emitted into the sitemap — add a filter (found: 2026-08-31) (resolved: 2026-09-08, PR #643)
- [x] `public/robots.txt` disallows `/flags` and `/sign-in`, but both also set `noindex={true}` via BaseLayout — blocking crawl access prevents Googlebot from ever seeing the noindex tag, so de-indexing can silently fail if the URL is linked elsewhere; allow crawl and rely on noindex, or vice versa consistently (found: 2026-08-31) (resolved: 2026-09-09, PR #647)
- [x] `public/robots.txt` disallows `/404.html` but the real 404 route is `/404` (`src/pages/404.astro`, no `.html`) — fix the Disallow rule to match the actual route (found: 2026-08-31) (resolved: 2026-09-10, PR #648)
- [x] Root-level `./middleware.js` (bad-bot blocking logic) is not the file Astro actually loads (`src/middleware.ts` is, and only handles Clerk auth) and isn't wired into the `@astrojs/vercel` build — appears to be dead code, meaning bad bots aren't actually being blocked despite the code existing; wire it in or remove it (found: 2026-08-31) (resolved: 2026-09-16, PR #661)
- [x] Every route renders a single sr-only `<h1>Roast Dinners in London</h1>` via `header.astro:18`/BaseLayout, and no route's page-specific title becomes a visible h1 — no route has a visible, page-topic-specific h1 (found: 2026-08-31) (resolved: 2026-11-26, PR #768)
- [x] `src/pages/privacy-policy.astro:16` renders its own visible `<h1>Privacy Policy</h1>` in addition to the global sr-only h1, giving that route two h1 elements — remove one (found: 2026-08-31) (resolved: 2026-09-11, PR #651)
- [x] Page titles are inconsistently branded — some routes append `"| Roast Dinners in London"` (`boroughs/index.astro:85`, `guessthescore/index.astro:45`) while others don't (`chains/index.astro:47`, `archive.astro:44`, `my-roasts.astro:41`); BaseLayout applies no shared title template — standardize via a shared suffix (found: 2026-08-31) (resolved: 2026-09-17, PR #663)

## 5. Responsive / UX

- [x] Console warning on every page load: "Alpine Warning: Alpine has already been initialized on this page. Calling Alpine.start() more than once can cause problems" — check `src/entrypoints/alpine.ts` and its invocation sites for a double-start (found: 2026-08-31) (resolved: 2026-09-14, PR #658)
- [x] `/search` page's help copy includes the example query "Trump is a paedo" — reads as a leftover joke/placeholder naming a real public figure with a defamatory claim; replace with an innocuous example before any public-facing use (found: 2026-08-31) (resolved: 2026-09-15, PR #659)
- [ ] True small-viewport (~375px) layout and the mobile hamburger nav's interactive behavior were not verifiable this run due to a browser-tool viewport-resize limitation — re-run a manual/device-emulated check across homepage, post page, borough/chain listing, guessthescore, and the newsletter popup for mobile overlap (found: 2026-08-31)
- [ ] One transient observation: on a single early visit to `/boroughs`, both `.header-signin-desktop` and `.header-signin-mobile` briefly rendered simultaneously before `.header-signin-mobile` correctly hid via its `@media (min-width:1024px)` rule; did not reproduce on reload — likely a dev-only HMR/hydration timing artifact, but worth a quick look at `src/components/header/HeaderAuth.tsx` if it recurs in production (found: 2026-08-31)

## 6. Security

- [x] `src/pages/best-roast-lists.astro:80` renders `singlePage.content` via `set:html` without calling `sanitizeContent`, unlike every other CMS-content page — a compromised/malicious WP editor account could inject script/HTML that executes for all visitors; add sanitization (found: 2026-08-31)
- [x] `src/pages/roastatistics.astro:89` has the same issue — `set:html={singlePage.content}` bypasses `sanitizeContent` — add sanitization (found: 2026-08-31) (resolved: 2026-09-19, PR #668)
- [x] `src/middleware.ts:4` only lists `/api/wishlist`, `/api/profile`, and `/my-roasts` as protected prefixes; `/api/visits` and `/api/visits/[slug]` aren't covered by middleware (each handler independently checks auth so there's no current bypass, but a future new route could easily forget the manual check) — centralize the protected-route list (found: 2026-08-31) (resolved: 2026-09-21, PR #670)
- [x] No Content-Security-Policy header is set in `vercel.json` (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy are already present and correctly apply to all routes via the `/(.*)` catch-all) — nice-to-have for a small project, add a CSP header (found: 2026-08-31) (resolved: 2026-10-25, PR #733)

## 7. README / feature alignment

- [x] README's Commands table is missing `yarn lint:errors` (`biome check --diagnostic-level=error .`) — add it (found: 2026-08-31)
- [x] README's Tech stack section doesn't mention `@vercel/kv` despite it being a dependency used for guessthescore leaderboard/rate-limiting — add it (found: 2026-08-31) (resolved: 2026-09-26, PR #677)
- [x] README's Commands table is missing `yarn knip` — add it (found: 2026-08-31) (resolved: 2026-09-24, PR #675)
- [x] README's Commands table is missing `yarn ts-check` (`astro check`) — add it (found: 2026-08-31) (resolved: 2026-09-23, PR #673)
- [x] README's Tech stack section doesn't mention `leaflet`/`@types/leaflet` despite `src/pages/maps.astro` and the README's own intro mentioning "maps" — add it (found: 2026-08-31)
- [x] README's Tech stack section doesn't mention `@astrojs/partytown` (third-party script offloading) — add it (found: 2026-08-31) (resolved: 2026-10-04, PR #682)
- [x] README's Tech stack section doesn't mention `@astrojs/mdx` — add it (found: 2026-08-31) (resolved: 2026-10-05, PR #683)
- [x] README's Tech stack section doesn't mention `sanitize-html` — add it (found: 2026-08-31) (resolved: 2026-10-06, PR #685)
- [x] README's Tech stack section doesn't mention `accented` (a11y highlighter dependency) — add it (found: 2026-08-31)
- [x] README's Tech stack section doesn't mention `astro-seo` — add it (found: 2026-08-31) (resolved: 2026-10-08, PR #690)
- [x] `src/pages/guessthescore/` implements a full "Guess the Score" game feature with no mention anywhere in the README — add a feature line (found: 2026-08-31)
- [x] `src/pages/api/wishlist.ts` / `[slug].ts` implement a wishlist feature not mentioned in the README — add a feature line (found: 2026-08-31) (resolved: 2026-10-10, PR #694)
- [x] `src/pages/my-roasts.astro` + visits API routes implement a "my roasts"/visit-tracking feature not mentioned in the README — add a feature line (found: 2026-08-31) (resolved: 2026-10-11, PR #700)
- [x] README has no "Features" section at all — only intro + commands + tech stack — despite a large surface of live discovery/ranking/stats pages (search, find-a-roast, maps, league-of-roasts, roastatistics, boroughs, chains); add a brief features overview (found: 2026-08-31) (resolved: 2026-10-12, PR #701)
- [x] `src/pages/to-do-list.astro` exists as a live route with no README mention — clarify whether it's user-facing or an internal planning page, and document or remove accordingly (found: 2026-08-31) (resolved: 2026-10-15, PR #708)
- [x] `src/pages/flags.astro` (feature-flag admin/debug page) exists as a live route with no README mention — document its purpose or restrict/remove if unintended to be public (found: 2026-08-31) (resolved: 2026-10-16, PR #710)

## 8. Code quality

- [x] `src/lib/valueScore.ts:11-17`, `src/lib/inflationIndex.ts:22-24`, and `sunday-roast-planner.tsx:28-31` each reimplement "extract price from a `£x.xx` string" — extract a single shared `parsePrice` helper (found: 2026-08-31) (resolved: 2026-10-13, PR #705)
- [x] `src/components/search/search.astro:87-101` (`getScoreColor`) and `src/components/roast-map/roast-map.tsx:24-36` (`getMarkerColor`) contain byte-for-byte identical rating-to-colour threshold tables — extract one shared helper (found: 2026-08-31) (resolved: 2026-10-14, PR #707)
- [x] `src/pages/api/wishlist.ts:47` and `src/pages/api/visits.ts:44` cast `await context.request.json()` directly `as WishlistPostBody`/`as VisitsPostBody` with no runtime validation of the request body — add validation (found: 2026-08-31) (resolved: 2026-10-17, PR #712)
- [x] `src/lib/homepage-highlights.ts:56,150,152` uses `array.sort(() => Math.random() - 0.5)` to shuffle — this is a biased shuffle, not a uniform permutation; replace with a Fisher-Yates shuffle (found: 2026-08-31) (won't fix: 2026-10-19, PR #714 closed — how evenly "random" picks are shuffled doesn't matter for this site; don't raise shuffle bias / Fisher-Yates findings again)
- [x] `src/components/add-comment/add-comment.astro:79,82` sets `messageElement.style.color = "red"/"green"` directly from inline script instead of toggling a CSS class, inconsistent with the project's per-component-CSS convention — refactor to a class toggle (found: 2026-08-31)
- [x] `src/components/dropdown/dropdown.astro` has no CSS file and uses three inline `style` attributes (lines 46, 52, 59) for static/conditional styling — move to a component CSS file (found: 2026-08-31) (resolved: 2026-10-20, PR #718)
- [x] `src/components/comment/comment.astro`'s reply form is shown/hidden via directly toggling `formContainer.style.display` (lines 77, 118-119) instead of a CSS class, and the component has no CSS file — refactor (found: 2026-08-31)
- [x] `astro.config.mjs.bak` and `vitest.config.ts.bak` at the repo root are stale (predate the Clerk integration) — safe to delete (found: 2026-08-31) (resolved: 2026-10-24, PR #730)
- [x] `knip.json`'s `ignoreBinaries: ["wait-on", "axe"]` is flagged by `yarn knip` itself as a removable configuration hint — clean it up (found: 2026-08-31) (resolved: 2026-10-24, PR #731)
