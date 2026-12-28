# Release 1.1 - Cook Like a Carcione

Status 2026-12-28: code IMPLEMENTED on pull request 7, not merged. Build planned Tue 19
January 2027: ONE build (about $2 from the Expo plan's monthly credit), then TestFlight
and App Review. Nothing here has run on a phone or an iPad.

## What goes in

1. Import a recipe from a website link (D-017).
2. iPad pass: reading size, layouts held any way up.
3. VoiceOver and large-text pass over every screen.
4. Founding Family fixes: none on file on 2026-12-28.

## Before the owner's yes

- His try in Expo Go from the PC (`npx expo start --go --lan --port 8084`), 10 minutes:
  1. Recipes: scroll, star a recipe, open one, start cook mode.
  2. "+ My recipe", "Found it on a website?": paste links from five or more recipe sites
     he really uses. Note which sites answer and which refuse. This is the one thing no
     test here could show.
  3. Settings > Accessibility > Display & Text Size > Larger Text at the top step: look
     at Recipes, a recipe, Shopping.
  4. VoiceOver on (triple-click the side button if set): swipe through Recipes and one
     recipe.
  5. On an iPad if one is at hand: Recipes, a recipe and cook mode, upright and sideways.
- Expo Go shows everything in this release; nothing in it is native.

## On his yes (one card from the release desk)

Merge pull request 7, count the month's builds on Expo, one production build from
`main`, TestFlight, then in App Store Connect: version 1.1, What's New and the
description line from `docs/STORE_LISTING.md`, the new paragraph on the live privacy
page (`docs/PRIVACY_POLICY.md`; the page is edited in his browser), submit.

## Proposals not built (each needs his word)

1. iPad sideways: ingredients on the left, method on the right.
2. iPhone upright only (native setting, would ride this build). Sideways works now but
   is cramped.
3. A solid strip behind Back and Favorite on the recipe page on phones.
4. Four columns of results on a 13-inch iPad held sideways.
5. Whole recipe names in the Shopping "for ..." line on wide screens.
6. Tab labels: now grow a little with text size; Apple's own apps keep them fixed.
7. Photo credit links as a bigger tap target.

## Known limits of link import

Pages without recipe data, recipes drawn by scripts, sites that refuse apps (how many
is unknown until the phone try), photos and nutrition from the page are not read.
