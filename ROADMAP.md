# Roadmap - APP-004 Cook Like a Carcione

The web cookbook in the handoff package (`reference/web/index.html`) is the working spec.

## Version 1.0 (TestFlight for family and friends)

| # | Piece | Status |
|---|---|---|
| 1 | Browse: chapters, meal tabs, filter chips, search, favourites | IMPLEMENTED (browser only) |
| 2 | Recipe page: scaler, 1 serving, cooking for one, swaps, other ways, tags, heat, storage, nutrition estimate, photo credit | IMPLEMENTED (browser only) |
| 3 | Cook mode: one step at a time, large text, screen stays awake | IMPLEMENTED (browser only; keep-awake needs a phone) |
| 4 | "I don't eat..." choices: hides recipes unless a swap is written, swap shown first | IMPLEMENTED (browser only) |
| 5 | Shopping list: combined totals, cook days, cooking plan with thaw and freeze notes, send the list | IMPLEMENTED (browser only) |
| 6 | What can I make? (gear and pantry, Cook now / Almost there) | IMPLEMENTED (browser only) |
| 7 | Macros: targets, My day, fits what's left, high-protein picks | IMPLEMENTED (browser only) |
| 8 | Suggest an idea, "You asked, we built it" (empty until a real request is built), photo credits, How it works | IMPLEMENTED (browser only; the email button needs a phone) |
| 8a | My recipes (D-011): add your own by typing or pasting, sorted on the phone; edit and delete; a "My recipes" row first on Recipes; a line that points out a step with no time or temperature | IMPLEMENTED (browser only; the keyboard over the long boxes needs the owner's phone try) |
| 8d | Recipe families (D-012): stacked card on Recipes, version list, chips on the recipe page | IMPLEMENTED (browser only; families are a temporary list until the content carries `family`) |
| 8e | Added batches (D-013): 65 from the owner's saved collection and 100 new, all Draft in the data (the label is not shown, D-016), 130 of 165 with an example photo | IMPLEMENTED (browser only). Open: the owner's cooking, example photos with credits, the Cooking project taking them in |
| 8f | Recipes tab: the top (title, search, filters) slides away on scroll down and returns on scroll up, so more recipes show (owner, 2026-12-09). TypeScript only, no build; rule in `src/core/hideOnScroll.ts` | RELEASED over the air 2026-12-10 (update group 6511b080); the owner's look at it in the store app is still open. 2026-12-10: the owner's phone showed the top still in view after a short scroll (the first rule waited for a scroll longer than the whole top). New rule (the top moves with the finger from the first point and rests all the way in or out) merged as pull request 4 and RELEASED over the air 2026-12-10 (update group f721d546); browser-checked only, the owner's look on his phone is still open |
| 8b | Import a recipe from a website link, on the phone (D-011 step 2, D-017): "Found it on a website?" on the add screen reads the page's own recipe data into the boxes; the address stays in Notes. Rules in `src/core/importLink.ts`. For version 1.1 | IMPLEMENTED (Jest and browser only; never run on a phone or against a real website; some sites refuse apps, how many is unknown) |
| 8c | Import from a video or a photo (D-011 step 3): research both routes and bring the owner costs | PROPOSED, not started |
| 9 | App icon and splash (D-009), store text and privacy page (`docs/STORE_LISTING.md`, `docs/PRIVACY_POLICY.md`): entered in App Store Connect and published 2026-12-09 | IMPLEMENTED |
| 10 | Over-the-air updates installed, `eas.json`, manual recipes in `.eas/workflows/` (`docs/AUTOMATION.md`, `docs/OTA_UPDATES.md`); Expo project and App Store Connect record need the owner | files IMPLEMENTED, nothing run |
| 11 | Independent review, iPad pass, VoiceOver and large-text pass. For version 1.1 | IMPLEMENTED 2026-12-28 (browser only: no real iPad, VoiceOver or Dynamic Type; review findings fixed, CHANGELOG). Proposals left for the owner: `docs/RELEASE_1.1.md` |
| 12 | Build 1.0.0 (2) (2026-12-09), on TestFlight, in the "Founding Family" group, attached to version 1.0 in App Store Connect | IMPLEMENTED; version 1.0 RELEASED 2026-12-10 (live on the App Store) |

## Version 1.1 (build planned Tue 19 Jan 2027, `docs/RELEASE_SCHEDULE.md`)

Rows 8b and 11 above, `version` 1.1.0. Founding Family fixes: none on file on 2026-12-28
(no TestFlight feedback, App Store reviews or crash reports). What the owner has to try
and say, and the store text: `docs/RELEASE_1.1.md`.

## Later (each needs its own decision)

- Paid: purchase code switched off, then the free and premium split, and how the first
  users keep everything (D-005).
- Reminders for thaw and marinate, shared family list, "I made this" photos and ratings,
  week planner, step timers, US/metric, leftovers mode, hosted content feed.
