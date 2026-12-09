# APP-004 Cook Like a Carcione: direction proposal

Status: PROPOSED (2026-12-07). Nothing built yet. Written from the handoff package
`Cook_Like_a_Carcione_App_Handoff.zip` (Edition 2, Dec 6 2026). Becomes the repo's
DECISIONS.md / ROADMAP.md once Nick approves.

## 1. What the app is
An iPhone and iPad cookbook built from Nick's own cookbook: 355 recipes in 25 chapters
(smoker, flat-top, weeknights, Barracks / Dorm, meal prep and more), a photo on every
recipe, and the tools that make it more than a list: scale a batch, cook for one, swaps
for what you don't eat, step-by-step cook mode, a combined shopping list with a cooking
plan, "What can I make?" from your gear and pantry, and a macros helper.
The web cookbook in the package already does all of this; the app is a native, offline,
polished version of it.

## 2. What the handoff already decides (Nick's decisions)
- Name: Cook Like a Carcione. Home-screen label shorter (proposed: "Carcione").
- iPhone + iPad (universal). Testers: family and friends on TestFlight, everything unlocked.
- Later: freemium (about 40 free recipes, shopping list and cook mode free;
  premium $4.99/mo or $29.99/yr, 7-day trial). Subscriptions only after 40-60 recipes are
  Tested with Nick's own photos.
- Testers become "Founding Family" with lifetime access when it goes paid.
- Never "Traeger" or "Blackstone" in the name, icon or marketing.
- The Cooking project stays the content source: recipes.json is versioned input, never
  hand-edited in the app repo.

## 3. Facts checked in the package
- recipes.json is the family copy: no portion rows, no household names. 9 Tested, 346 Draft.
- Photos: 355 example photos (CC BY 250, CC BY-SA 96, CC0/PD 9). Credits must show in the app.
- 31 recipe titles and one chapter ("Blackstone Nights") use Traeger or Blackstone.
  Nick's rule covers name, icon and marketing; store screenshots of those screens would be
  marketing. See open question Q3.
- index_personal.html carries household presets: reference only, never shipped.

## 4. Where the handoff and this project's rules differ (recommendation)
The handoff recommends Sign in with Apple, RevenueCat and a sync backend (Supabase or
Render). This project's rules say: no servers, accounts or paid services without approval,
minimal subscriptions. Recommendation: version 1.0 keeps everything on the phone with no
sign-in (like the other three apps), and decide accounts, sync and how "Founding Family"
lifetime access works only when Nick turns on paid (Phase C). Nothing is lost: TestFlight
is all unlocked anyway.

## 5. Recommended MVP (version 1.0, TestFlight)
Everything the web cookbook does, on the device, plus the house standards:
1. Browse: meal tabs, chapters, search, filter chips, favourites.
2. Recipe page: scaler (x1/2 to x4, 1 serving), cooking for one, swaps, other ways to cook,
   contains/diet tags, heat levels, storage, nutrition estimate, photo with credit.
3. Cook mode: large text, one step at a time, screen stays awake.
4. "I don't eat..." filter.
5. Shopping list with combined totals, cook days and the cooking plan (thaw, marinate,
   freeze-now notes).
6. What can I make? (gear + pantry, Cook now / Almost there).
7. Macros: targets, My day log, "fits what's left", labelled "estimates, not medical advice".
8. House standards: Suggest an idea (nicksaiworld@gmail.com), "You asked, we built it",
   over-the-air updates from the first build, the Emberhop build automation recipe,
   a privacy and support page, iPad layout.
Look: the cookbook's Smokehouse style (charcoal, amber, ember highlights, bold all-caps
headings), redone for a phone.

## 6. Technical decisions (recommended)
- Expo + React Native + TypeScript + Expo Router, same free tools as the other apps,
  separate repo and code. Pure logic (scaling, parsing ingredient lines, shopping totals,
  pantry matching, macros) in `src/core/` with Jest tests, ported from the web page's
  functions (`scale`, `parseLine`, `buildItems`, `canCook`, `kScore`, `calcTargets`).
- Content bundled in the app (recipes.json + 355 photos, about 32 MB) so it works offline.
  New recipe batches ship as an over-the-air update; a hosted content feed is a later step.
- Data on the device only (favourites, list, avoid list, targets). No account, no server,
  no analytics. App Privacy: only what expo-updates sends (Device ID + Crash Data).
- A content check script in the repo validates recipes.json against the schema.

## 7. Roadmap
- Phase A: repo, scaffold, content check (needs the repo from Nick).
- Phase B1 (first prototype, Expo Go): browse, recipe page with scaler and swaps, cook mode,
  favourites, Smokehouse look. Nick scans a QR code from his PC.
- Phase B2: shopping list and plan, What can I make?, macros, "I don't eat...", Suggest an idea.
- Phase B3: review pass, iPad, store page and privacy page, then ONE build on Nick's "build"
  and TestFlight to Founding Family.
- Phase C (later, own decision): paid tier, accounts/sync, Founding Family lifetime access.
- Phase D (later): reminders, shared family list, "I made this" photos and ratings.

## 8. Needs from Nick
1. Create an empty private GitHub repo `cook-like-a-carcione` and add it to this project.
2. Q1 Bundle ID: proposed `com.cooklikeacarcione.app` (cannot change after first upload).
3. Q2 Approve the direction: on-device 1.0, no sign-in or RevenueCat yet.
4. Q3 Brand words in recipe titles: show them as written, or have the Cooking project use
   plain words ("Smoker", "Flat-top") before screenshots.
5. Later, before the first build: the Expo project and App Store Connect record (a thread
   can help with both).

## 9. Growth, paid and releases (Nick, 2026-12-07: "growth, paid, and new releases", "also over OTA updating")
Same rules as the other apps.
- Money model (handoff decision, kept): free app with about 40 recipes, shopping list and
  cook mode; optional premium ($4.99/mo, $29.99/yr, 7-day trial) for the full cookbook and
  the planning tools. No forced ads, no pressure screens. There is no in-app currency
  planned; if one is ever added, free currency must not be able to buy out the store.
  Purchase code is written switched off (a single switch, like `STORE_ON` in Emberhop) and
  turned on only on Nick's word, after 40-60 recipes are Tested with his photos.
- Growth: new recipe batches from the Cooking project as the steady reason to come back;
  seasonal collections (holiday, game day, summer smoker); "You asked, we built it" in every
  release note; Suggest an idea in the app; rating prompt (Apple's own sheet, never
  rewarded); share a recipe as a picture or link; later the handoff's backlog (week planner,
  step timers, leftovers mode, US/metric, cost per serving, "I made this").
- Releases: small JavaScript and content changes go over the air (expo-updates, from the
  first build) on Nick's word after his phone try; native changes are batched into one
  store build, version raised each time; release automatically when Apple approves;
  submitting always needs his "submit". Steps kept in `docs/RELEASE_PLAN.md`.
