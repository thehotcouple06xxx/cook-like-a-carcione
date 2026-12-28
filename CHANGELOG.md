# Changelog - APP-004 Cook Like a Carcione

## Unreleased

- 2026-12-12: `docs/RELEASE_WITHOUT_PC.md` added (PROPOSED): releases through Apple's App Store Connect API from the private `app-release-desk` repository instead of Chrome or the PC. Docs only, no build.
- 2026-12-11: `docs/RELEASE_SCHEDULE.md` added: the dated release schedule the owner approved by decision card ("Approve all rows, start the desk"), and how the daily release desk keeps it. Docs only, no build.
- 2026-12-07: project created (Expo SDK 58). Content from the Cooking project's handoff
  (Edition 2 · Dec 6, 2026: 355 recipes, 25 chapters, 355 example photos) added under
  `content/`, with a content check. First prototype: browse, recipe page, cook mode,
  favourites. Checked in a desktop browser at phone and iPad sizes; not yet on a phone.
- 2026-12-07: five tabs (Recipes, Shopping, Make, Macros, More). Shopping list with
  combined totals, cook days, a cooking plan and freeze and thaw notes; "I don't eat"
  choices; What can I make?; Macros with My day; Suggest an idea, "You asked, we built
  it", photo credits and How it works. Rules ported from the web cookbook into
  `src/core/` (44 tests). Browser-checked only.
- 2026-12-07: independent review of the whole app (11 findings, all handled). Fixed:
  the search box losing the keyboard after one letter; "today" not moving on when the
  app stays open past midnight; a failed read of saved things could wipe them; the recipe
  page now opens at the batch size on the shopping list; duplicate keys in "Other ways to
  cook it"; number fields under the keyboard; VoiceOver now says the step in cook mode;
  chip contrast; large-text clipping on round buttons and tabs; freeze and thaw advice
  for fish and more cuts (D-008). 48 tests.
- 2026-12-07: release groundwork, nothing run: `expo-updates` installed (runtime version
  follows the app version), `eas.json`, three manual recipes in `.eas/workflows/`,
  `docs/AUTOMATION.md`, `docs/OTA_UPDATES.md`; drafts of the store listing and privacy
  page (PROPOSED). Three icon choices drawn for the owner.
- 2026-12-07: app icon and splash picture (D-009, the owner's choice: pot badge with a C).
- 2026-12-07: the label under the icon is "Cook" (D-010).
- 2026-12-07: "My recipes" (D-011, on the owner's "go"). A cook adds their own recipe by
  typing it or pasting it; "Sort it for me" puts pasted text into name, serves, minutes,
  ingredients, steps and notes without losing a line (`src/core/myRecipes.ts`, 19 tests).
  Saved recipes show first on Recipes and work with batch size, cook mode, the shopping
  list, favourites and search. Kept in the same saved entry on the device (`mine`).
  Independent review: 23 findings; fixed the ones that lost text, mis-sorted lines or
  scaled a typed "1 1/2" wrongly, and a regression it caught (cards had lost "Makes 12"
  on 92 cookbook recipes). Left for later: a persisted id counter, a Done key on the
  number pad. 67 tests; browser-checked only.
- 2026-12-08: recipe families (D-012). A "Several ways to make it" row of stacked cards on
  Recipes, a version list page (`src/app/family/[name].tsx`) and a family box with chips
  on the recipe page; rules in `src/core/families.ts` (6 tests, 73 in all). Eight
  families from a temporary id list (`src/data/families.ts`). Checked in a desktop
  browser at phone size (card, list, a version, switching with a chip, Back); not on a
  phone. `npm run validate` passes.
- 2026-12-07 evening: 165 recipes added on the owner's word (D-013), R356 to R520, in
  `content/additions/`: 65 reworked from his saved collection and 100 new across 16
  chapters. All Draft, no photos, never cooked as written. The book shows 520 recipes.
  `npm run content` now checks the added files too. Families grew from 8 to about 45
  (the added recipes carry `family`; their cookbook siblings are in the temporary list).
  A recipe page and a family card cope with a recipe that has no photo. Independent
  review of all 165 before they went in. Browser-checked (five recipe pages, search);
  `npm run validate` passes (73 tests).
- 2026-12-08: a link the app does not know opens Recipes (`src/app/+not-found.tsx`).
  `scripts/onefile-preview.py` packs the web export into one HTML file that opens from
  disk (photos shrunk, navigation kept in memory); it is a preview for the owner, not a
  release. Checked by opening the file in a browser: home, a family, a recipe, cook mode,
  all five tabs.
- 2026-12-08: household first names removed from 12 recipes in the app's copy of the
  cookbook on the owner's word (D-014): 22 places, plain words instead. Checked that no
  such name is left anywhere in the file; `npm run validate` passes.
- 2026-12-08: FIRST BUILD. On the owner's word ("ok build it") he ran the first store
  build himself from his PC: 1.0.0 (1), profile production, channel production, Expo
  build a035d693-90a0-4fa0-b889-715144e1cebe, from branch commit 3ab7df0 (pull request 1,
  not yet merged), finished 6:45 PM Pacific. The Expo project is
  @thehotcouple06xxx/cook-like-a-carcione; its id was written into `app.json` on his PC
  by `eas init` and is NOT in the repository yet. Whether it reached TestFlight is not
  checked from here.
- 2026-12-08: brand words replaced with plain words in every recipe, chapter name
  "Flat-Top Nights" (D-015); the word "Draft" no longer shows in the app (D-016). A photo
  finder for the 165 added recipes (`scripts/find-photos.js`, runs on the owner's PC,
  changes nothing in the app). App Store Connect: app id 6844821768, record renamed
  "Cook Like a Carcione"; TestFlight external group "Founding Family", build 1.0.0 (1)
  sent to Beta App Review. Nothing submitted for App Review.
- 2026-12-09: Expo project link saved in `app.json` (from the owner's PC) and the update
  address added (`updates.url`). Build 1.0.0 (1) was made WITHOUT an update address, so it
  cannot receive over-the-air updates: changes since it reach phones only with the next
  build, and over-the-air works from that build on.
- 2026-12-09: example photos with credits for 130 of the 165 added recipes (searched from
  the owner's PC, every picture looked at; `scripts/find-photos*.js`, `scripts/import-photos.py`,
  `docs/Photo_Credits.md`). 35 added recipes still show a letter tile. In no build yet.
- 2026-12-09: pull requests 1 and 2 are merged to `main` on the owner's word. SECOND BUILD
  1.0.0 (2) on his word ("merge 2 and then build"): Expo build 5fdc080c, production, from
  `main` ae36c9b, finished 2:22 PM Pacific. It has the plain words, no Draft label, the 130
  new photos, and is the first build with an update address (over-the-air updates work
  from it). Not yet sent to TestFlight. It was the 15th of 15 iOS builds in December across
  all four Expo projects: none are left until the reset on 31 December 4 PM Pacific.
- 2026-12-09 evening, store page for 1.0 on the owner's word ("go on the store page you
  have my approval to do anything to get it submitted tonight"). No build used. In App
  Store Connect (app 6844821768, version 1.0): subtitle, promotional text, description,
  keywords, category Food & Drink, copyright "2026 NicksAIWorld", review notes, no sign-in,
  automatic release, build 1.0.0 (2) attached, price free, 147 countries (no EU, no China
  mainland, like his other apps), content rights "yes, has the rights", age rating answers
  (all none or no, except Health or Wellness Topics: yes, because of the Macros targets;
  result 9+), App Privacy PUBLISHED (Device ID: Analytics and App Functionality; Crash
  Data: App Functionality; not linked, no tracking). The public privacy and support page
  is live at https://sites.google.com/view/cook-like-a-carcione and is both the Support
  URL and the Privacy Policy URL. Store screenshots (six iPhone 6.9", six iPad 13", made
  in a browser from the web export) are in `store/screenshots/`. Build 1.0.0 (2) is in
  the TestFlight group "Founding Family" (approved for it at once).
- 2026-12-09 7:50 PM Pacific: version 1.0 with build 1.0.0 (2) SUBMITTED for App Review
  on the owner's word ("you can imput it for me and submit i gicve approval"); App Store
  Connect shows "Waiting for Review"; automatic release once approved. Screenshots on
  the page: iPhone medium display (1206x2622 copies made on his PC), iPhone large display
  (the 1320x2868 files) and iPad 13" (2064x2752), six each. Review contact saved. If
  Apple rejects or asks for information: read the message in App Review, tell the owner.
- 2026-12-10: version 1.0 (build 2) is RELEASED: live on the App Store at
  https://apps.apple.com/us/app/cook-like-a-carcione/id6844821768 (the owner reported it;
  public page read 11:45 AM Pacific: free, 9+, Food & Drink, iPhone and iPad, "Data Not
  Linked to You", six screenshots, privacy page link works). Over-the-air updates now
  reach real users: publish only on the owner's word that names the publish.
- 2026-12-10: on Recipes the top (title, search, meal and filter chips, "I don't eat")
  slides away when the list is scrolled down and returns on the first scroll up, at the
  very top, when the search box has the keyboard, and when the list changes (owner's ask,
  2026-12-09; ROADMAP 8f). Rule in `src/core/hideOnScroll.ts` (6 tests). TypeScript only.
  Seen in a browser at phone and iPad sizes, not on a phone. Not in the live app.
- 2026-12-10 11:52 AM Pacific: pull request 3 MERGED to `main` (8e8afe2) on the owner's
  word ("Merge 3 push it OTA"); rollback point ae36c9b. FIRST over-the-air update
  PUBLISHED once from his PC about noon: "Recipes: the top slides away while scrolling",
  channel production, runtime 1.0.0, iOS, update group
  6511b080-79a8-4bef-a5db-7bc420620532, from `main` 8e8afe2 (as reported by the publish
  command on his PC; not read back from Expo here). No native file changed since build
  1.0.0 (2). `npm run validate` passed there first (79 tests). It reaches the live App
  Store app on its next launches. Not yet confirmed on a phone.
- 2026-12-10: the owner's phone showed the top of Recipes still in view after a short
  scroll. The first rule only hid it after the list had moved further than the whole top
  (about 360 points on his phone); it is also unconfirmed whether his app had taken the
  update yet. New rule in `src/core/hideOnScroll.ts` (9 tests, 82 in all): the top moves
  with the finger from the first point and rests all the way in or out when the list
  stops. TypeScript only; browser-checked at phone size; not merged, not published.
- 2026-12-10: pull request 4 merged on the owner's word ("Merge and push ota"; `main`
  452d0b5, rollback point 8e8afe2) and published over the air once from his PC: update
  group f721d546-5ac4-4e58-8870-817db8f2efe4, channel production, runtime 1.0.0, iOS.
  No build. Not yet confirmed on his phone. The Expo project is linked to this GitHub
  repository since 2026-12-10 (nothing run through it yet).
- 2026-12-11: release flow for all the owner's apps (his words, project chat): when a
  release is ready he gets one yes or no with what goes in; his yes covers merge, build,
  TestFlight and submit for exactly that list; anything new needs a new ask. Planned by
  the release desk (PROPOSED here until it is in ROADMAP): 1.1 on 19 January 2027.
  `docs/OTA_UPDATES.md` now says what may go over the air to the live app.
- 2026-12-28, for version 1.1 (pull request 7; not merged, not built, not on any phone):
  - Import from a website link (ROADMAP 8b, D-017): "Found it on a website?" on the add
    screen. The phone fetches the page itself and `src/core/importLink.ts` reads the
    page's own recipe data (schema.org Recipe) into the boxes; the address is kept in
    Notes. No server, no new package.
  - iPad, VoiceOver and large-text pass (ROADMAP 11) over every screen: `src/ui/a11y.ts`,
    text caps in `src/ui/theme.ts`, a busy and disabled state on the shared button, the
    Recipes top stays in view while a screen reader is on (`keepTop`), iPad reading size
    1.2 on the recipe page and cook mode, chips and text links 44 points high, the
    recipe photo capped at 45% of the window height, a low-window Recipes top for a
    phone on its side.
  - Independent review: 1 docs finding, 5 to fix, 8 small; all fixed except three left on
    purpose (older Latin-1 pages may show odd letters; international domain names are
    refused; where a streamed read is not available a page with no stated length is read
    whole). The parser is bounded against hostile pages (40 timing tests).
  - `version` 1.1.0 in `app.json`. `npm run validate` passes (160 tests).
  - Founding Family fixes: none on file (no TestFlight feedback, reviews or crashes).

