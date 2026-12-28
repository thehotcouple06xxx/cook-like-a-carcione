# Build and release automation - Cook Like a Carcione

Status: files in place; no recipe in `.eas/workflows/` has been run. The same recipe as
the owner's other apps (his standard of 2026-12-06 for all apps and future ones). The
Expo project @thehotcouple06xxx/cook-like-a-carcione exists and is linked to this GitHub
repository since 2026-12-10 (done in the owner's browser on his word), so a build can be
started from GitHub; builds 1 and 2 and both over-the-air updates were run from his PC.

## What stays with the owner, always

- The words **merge**, **build** and **submit**. Automation only shortens what happens
  after each word.
- Apple and Expo sign-ins, agreements, anything that costs money.
- No file in `.eas/workflows/` has an `on:` block. Nothing builds, publishes or submits
  because of a push, a pull request or a schedule. Do not add one without an APPROVED
  decision.
- Never put a label that starts with `eas-build` on a pull request: once the repository
  is linked to Expo, such a label builds on every push and burns the month's builds.
- Never re-run a failed release run without his word: it spends another build.

## The recipes (all manual)

- `.eas/workflows/release-ios.yml`: one store build from the `production` profile, then
  the upload to TestFlight. It stops there.
- `.eas/workflows/publish-update-preview.yml` and `publish-update-production.yml`: an
  over-the-air update after `npm run validate` passes. Production publishes from `main`
  only. See `docs/OTA_UPDATES.md`.

## Rules for the agent before a build

1. The owner's own "build" for this app, after his Expo Go try and the merge.
2. Count the month's iOS builds on Expo across ALL projects of the account and tell him
   the number first (Free plan: 15 a month, shared by all his apps).
3. `main` is green and `version` in `app.json` is right.
4. One build per word. Never retry a failed build without telling him.

## Before the first build (needs the owner; none done)

1. Create the Expo project and link it: on his PC, in this folder,
   `npx eas-cli@latest init` (writes the project id and the update address into
   `app.json`; commit that).
2. App Store Connect: create the app record (name "Cook Like a Carcione", bundle id
   `com.cooklikeacarcione.app`, SKU `CLAC-001`), then put its Apple ID number in
   `eas.json` under `submit.production.ios.ascAppId`.
3. The first build is started by him at the PC once, interactively, so Expo can create
   the signing certificate and profile for the new bundle id:
   `npx eas-cli@latest build --platform ios --profile production --auto-submit`.
4. After one build has succeeded: link the GitHub repository on the Expo project's
   GitHub page (his click), and check that its "Build triggers" list is empty. From then
   on the agent can start `release-ios.yml` on his "build".
5. Before submitting: App Privacy answers and the privacy page (`docs/PRIVACY_POLICY.md`).

## Rollback

All of this is files in the repository plus one link on expo.dev. Remove the files and
unlink the repository to undo it. Building from the PC keeps working throughout.
