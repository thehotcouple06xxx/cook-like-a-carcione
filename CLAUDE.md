# CLAUDE.md - APP-004 Cook Like a Carcione

Guidance for any AI agent (Claude, ChatGPT, others) or person working here. Read
`DECISIONS.md` first, then `ROADMAP.md`. Also read `AGENTS.md` (Expo's own guidance for
this SDK).

## Current state (keep current)

- 2026-12-07: APP-004 started from the Cooking project's handoff package (Edition 2,
  355 recipes). Direction APPROVED by the owner (D-001 to D-006). Bundle id
  `com.cooklikeacarcione.app` (D-003). First store build 1.0.0 (1) made by the owner on
  2026-12-08 from branch commit 3ab7df0 (Expo project @thehotcouple06xxx/cook-like-a-carcione;
  the project id from `eas init` is on his PC only and must be committed). See CHANGELOG.
- Built so far (branch `claude/project-thread-ghf1ul`, pull request 1, IMPLEMENTED, seen
  in a desktop browser only, never on a phone): every feature of the web cookbook.
  Five tabs: Recipes (meal tabs, filter chips, search, chapters, favourites, "I don't
  eat"), Shopping (combined totals, cook days, cooking plan, freeze and thaw notes),
  Make ("What can I make?"), Macros (targets, My day), More (ideas, photo credits, How
  it works). Recipe page and cook mode (screen stays awake). Everything a person saves
  is one AsyncStorage entry (`src/state/store.tsx`). An independent review compared
  the rules with the web cookbook for all 355 recipes (CHANGELOG).
- My recipes (D-011, owner's "go" 2026-12-07): a cook adds their own recipes by typing or
  pasting (`src/app/my.tsx`, rules in `src/core/myRecipes.ts`). They live in the saved
  entry (`mine`), never in `content/`, and are turned into the cookbook's recipe shape by
  `toRecipe`; screens read the combined list through `useBook()` in `src/state/book.ts`.
  Browser only. Import from a video or a photo is PROPOSED, not built.
- Recipe families (D-012): several versions of one dish show as one stacked card on
  Recipes, a version list (`src/app/family/[name].tsx`) and chips on the recipe page;
  rules in `src/core/families.ts`. `src/data/families.ts` is a TEMPORARY id list until
  the content carries `family` and `familyNote` (content request 3). Browser only.
- Added batches (D-013, owner's word 2026-12-07): 165 Draft recipes (R356 to R520) live
  in `content/additions/*.json`, joined to the book in `src/data/cookbook.ts`. No photos,
  never cooked as written. They are also input for the Cooking project (content request
  4), which takes them into `recipes.json`; do not polish them here beyond fixes.
- Release groundwork is in the repository and NOTHING has been run: `expo-updates`,
  `eas.json`, manual recipes in `.eas/workflows/` (`docs/AUTOMATION.md`,
  `docs/OTA_UPDATES.md`), store and privacy drafts (PROPOSED). The icon is chosen (D-009). Open: the Expo
  project, the App Store Connect record (`ROADMAP.md` rows 9 to 12).
- 2026-12-08: brand words are plain words in every recipe (D-015, `npm run content` fails
  on them) and the word "Draft" is not shown in the app (D-016; `status` stays in the
  data). App Store Connect app id 6844821768, record "Cook Like a Carcione"; TestFlight
  external group "Founding Family" has build 1.0.0 (1) in Beta App Review; nothing is
  submitted for App Review. 2026-12-09: 130 of the 165 added recipes have an example photo with
  its credit (35 still show a letter tile, listed in `docs/Photo_Credits.md`); the
  finder is `scripts/find-photos*.js` (run on the owner's PC) and `scripts/import-photos.py`;
  every photo is looked at before it goes in. Build 1.0.0 (1) has no update address, so
  it cannot take over-the-air updates: everything since it needs the next build.
- 2026-12-09: `main` (ae36c9b) holds everything above (pull requests 1 and 2 merged on the
  owner's word). Build 1.0.0 (2) (Expo 5fdc080c, from that commit) is finished and is the
  first that takes over-the-air updates; not yet on TestFlight. December's 15 builds are
  all used.
- 2026-12-09 evening: version 1.0 with build 1.0.0 (2) is SUBMITTED for App Review on the
  owner's word (waiting for review, automatic release, 147 countries, free, age 9+). The
  store text, privacy answers (published) and the public page
  https://sites.google.com/view/cook-like-a-carcione are recorded in
  `docs/STORE_LISTING.md` and `docs/PRIVACY_POLICY.md`; screenshots in
  `store/screenshots/`. Build 2 is also in the TestFlight group "Founding Family". Next
  small thing the owner asked for: ROADMAP row 8f (over the air, no build).
- 2026-12-10: version 1.0 (build 2) is LIVE on the App Store
  (https://apps.apple.com/us/app/cook-like-a-carcione/id6844821768). An over-the-air
  update now reaches real users.
  `main` is 452d0b5 (pull request 4; second update f721d546: the top moves away from the
  first point of a scroll). Before that `main` was 8e8afe2 (pull request 3). The first update is out (2026-12-10, group
  6511b080: the top of Recipes slides away while scrolling, `src/core/hideOnScroll.ts`).
- 2026-12-28, for version 1.1 (pull request 7, NOT merged when written; build planned
  19 January 2027, `docs/RELEASE_1.1.md`): import from a website link (D-017,
  `src/core/importLink.ts`, the fetch is in `src/app/my.tsx`; the app now contacts a
  website the cook names) and the iPad, VoiceOver and large-text pass (`src/ui/a11y.ts`,
  `CAP` in `src/ui/theme.ts`). Jest and browser only. `version` is 1.1.0, so once this is
  on `main` an over-the-air update from `main` no longer reaches the live 1.0 (runtime
  1.0.0): a fix for 1.0 must be published from a branch cut at 452d0b5.
- `src/data/youAsked.ts` holds only real requests that were built; it is empty.
- Purchases, accounts and servers: none. See D-004.

## Owner approvals required

Ask before: purchases or paid services, creating accounts, App Store or TestFlight
submission, anything irreversible, architecture changes, and merging product features
into `main`. A build happens only on the owner's word "build", after he has tried the
code in Expo Go from his PC (`npx expo start --go --lan --port 8084`). The free Expo plan
gives 15 iOS builds a month shared by all his apps: never ask for a build for something
small, and count the month's builds across all Expo projects first.

## Rules

- This repository is independent of APP-001 (KindCut), APP-002 (Emberhop) and APP-003
  (Yanni's PuzzleWick Island). Share no code or design decisions without the owner's
  approval. The same free tools are used, nothing else.
- CONTENT IS INPUT. `content/recipes.json` and `content/photos/` come from the owner's
  Cooking project and are never hand-edited here. A change the app needs is written in
  `docs/CONTENT_REQUESTS.md`. After new content arrives run `npm run content`.
- Never ship `index_personal.html` or any per-person data. `npm run content` fails if the
  recipes file is not the family copy.
- Never use "Traeger" or "Blackstone" in the app name, icon, store text or screenshots.
- Photos are example photos under Creative Commons licences: the credit and the words
  "Example photo, not from our kitchen" stay under every photo (`docs/Photo_Credits.md`).
- Nutrition numbers always carry "estimates"; no health claims.
- `src/core/` is pure TypeScript: no imports from react, react-native or expo (ESLint
  enforces it). Every rule there has a Jest test. Screens in `src/app/` and `src/ui/`
  only call it.
- Run `npm run validate` before every commit. Do not claim a check passed without
  running it.
- Add packages with `npx expo install`. Where that cannot reach Expo's servers (cloud
  sessions), read the version from `node_modules/expo/bundledNativeModules.json` and
  `npm install` exactly that. Do not hand-edit `ios/` or `android/`.
- No secrets in the repository. No servers, accounts or analytics unless a decision is
  APPROVED.
- Product features reach `main` only through a pull request the owner approves.
- The recipes in `.eas/workflows/` are manual only. Never add an `on:` block or an
  `eas-build-*` pull request label. Publish an over-the-air update only on the owner's
  word after his phone try (`docs/OTA_UPDATES.md`); a pull request that changes anything
  native raises `version` in `app.json`.
- Keep `DECISIONS.md`, `ROADMAP.md` and `CHANGELOG.md` true to the code in the same
  commit. Labels: PROPOSED, APPROVED, IN PROGRESS, IMPLEMENTED, TESTED, RELEASED.
