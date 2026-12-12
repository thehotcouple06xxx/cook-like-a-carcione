# Over-the-air updates - Cook Like a Carcione

Status: `expo-updates` is installed and `runtimeVersion` follows the app version
(APPROVED by the owner for this app, 2026-12-06: "also over OTA updating"). It becomes
active with the first store build. Nothing has been published. The update address is
added to `app.json` when the Expo project is created (`docs/AUTOMATION.md`).

## What can go over the air

TypeScript, screen text, colours, numbers, and CONTENT: a new `content/recipes.json`
and new photos from the Cooking project. That is how new recipe batches reach cooks
without a store build.

Since the app is live (2026-12-10) the owner's rule for all his apps, as passed on by the
project's coordinator and release desk (2026-12-09 and 2026-12-11; his own wording is in
the project chat, not in this repository): over the air is for fixes, wording, small
tuning and, for this app, new or corrected recipes, photos and credits. A new screen or
new behaviour goes through a store build and App Review. Each publish still needs his
word.

Never over the air: a new native package, a change to the native parts of `app.json`
(permissions, bundle id, icon, splash, plugins). Those need a store build.

## Rules

- A pull request that adds or changes anything native raises `version` in `app.json`
  in the same pull request. An update only reaches builds with the same version.
- Publish only on the owner's word, after his phone try: preview channel first, his
  look, then production.
- Before publishing, compare with the commit of the installed store build
  (`git diff <build commit>..main -- package.json app.json`): any native change means
  no update, a build instead.
- Record every published update in `CHANGELOG.md`.
- An update with a big photo set is a big download; say the size to the owner first.

## Privacy

With `expo-updates` the app asks Expo's update server for a new version at launch. That
request carries a random install ID and, after a failed update, crash details. App
Privacy answers are therefore Device ID and Crash Data (not linked to the person, not
used for tracking), not "Data Not Collected". Wording: `docs/PRIVACY_POLICY.md`.
