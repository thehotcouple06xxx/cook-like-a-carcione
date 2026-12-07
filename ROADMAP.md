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
| 9 | App icon (three choices drawn, the owner picks), splash, store text and privacy page drafts (`docs/STORE_LISTING.md`, `docs/PRIVACY_POLICY.md`, PROPOSED) | IN PROGRESS |
| 10 | Over-the-air updates installed, `eas.json`, manual recipes in `.eas/workflows/` (`docs/AUTOMATION.md`, `docs/OTA_UPDATES.md`); Expo project and App Store Connect record need the owner | files IMPLEMENTED, nothing run |
| 11 | Independent review, iPad pass, VoiceOver and large-text pass | not started |
| 12 | ONE build on the owner's "build", TestFlight "Founding Family" group | not started |

## Later (each needs its own decision)

- Paid: purchase code switched off, then the free and premium split, and how the first
  users keep everything (D-005).
- Reminders for thaw and marinate, shared family list, "I made this" photos and ratings,
  week planner, step timers, US/metric, leftovers mode, hosted content feed.
