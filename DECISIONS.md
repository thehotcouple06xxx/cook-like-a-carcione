# Decisions - APP-004 Cook Like a Carcione

| ID | Date | Decision | Status |
|---|---|---|---|
| D-001 | 2026-12-06 | Name "Cook Like a Carcione"; iPhone and iPad; family and friends test on TestFlight with everything unlocked; freemium later (about 40 free recipes, shopping list and cook mode free; $4.99 a month or $29.99 a year, 7-day trial), switched on only after 40 to 60 recipes are Tested with the owner's photos. From the handoff package. | APPROVED (owner, in the handoff) |
| D-002 | 2026-12-07 | The app follows the same rules as the owner's other apps: his words merge, build and submit; phone try in Expo Go before any build; "Suggest an idea" and "You asked, we built it"; over-the-air updates from the first build; growth, paid features and new releases are planned for. | APPROVED (owner, project chat, 2026-12-06 7:23 PM Pacific) |
| D-003 | 2026-12-07 | Bundle id `com.cooklikeacarcione.app`. | APPROVED (owner: "looks good to me") |
| D-004 | 2026-12-07 | Version 1.0 keeps everything on the device: no sign-in, no RevenueCat, no server. The handoff suggested those; they are decided again when paid is switched on. Stack: Expo, React Native, TypeScript, Expo Router; content bundled in the app. | APPROVED (owner, decision card "Go as proposed", 7:25 PM Pacific) |
| D-005 | 2026-12-07 | The first users, family and friends, keep everything free for good, updates included ("since they are helping me build it"). How (stay on TestFlight, Apple offer codes, or sign-in with a lifetime grant) is chosen when paid is switched on. | Rule APPROVED (owner, 7:26 PM Pacific); method OPEN |
| D-006 | 2026-12-07 | Brand words: ask the Cooking project to use plain words ("Smoker", "Flat-top") in place of Traeger and Blackstone in recipe text and the chapter name. The app does not rewrite content itself. | APPROVED (owner: "go with your recommendations"); request written in `docs/CONTENT_REQUESTS.md`, not yet done |
| D-007 | 2026-12-07 | Look: the cookbook's Smokehouse style (charcoal, amber, ember; Oswald, Source Sans 3, IBM Plex Mono, all under the Open Font License). Browse opens on chapters as side-scrolling rows; any search or filter turns it into one list. | PROPOSED (agent; the owner has not seen it on a phone) |
| D-008 | 2026-12-07 | Freeze and thaw advice covers more than the web cookbook: fish, shellfish, lamb, brisket, ribs and tri-tip count as meat-counter items; ribeye keeps 3 to 5 days; stock, broth, smoked, shelf-stable and leftover items never get a freeze note. Found by the independent review: the web rules gave raw fish no advice and told the cook to freeze chicken stock. | IMPLEMENTED (agent's call, food-safety fix; tests in `src/core/__tests__/shopping.test.ts`) |

Full first proposal: `docs/DIRECTION_2026-12-07.md`.
