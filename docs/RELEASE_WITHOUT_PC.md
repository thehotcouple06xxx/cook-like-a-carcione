# Releasing without the PC or a browser sign-in

Status: PROPOSED (2026-12-12). Nothing has run against Apple yet. No build
is needed for any of this, and it is free.

The owner asked (2026-12-11) that a release is one Yes from his phone, with
his PC off and nobody signed in to App Store Connect in Chrome. The way:
Apple's App Store Connect API with a team key (role App Manager), kept as a
secret in the private repository `thehotcouple06xxx/app-release-desk`, used
only by a GitHub Actions workflow there that a Claude thread starts after
his Yes. That repository holds the tool, the setup steps and the full list
of what Apple allows (`docs/WHAT_APPLE_ALLOWS.md`).

In that tool this app is `cook`.

## What changes for this app

- Builds: unchanged. Expo builds in the cloud and uploads to TestFlight with
  the key it already holds (`docs/AUTOMATION.md`).
- Creating the version, attaching the build, What's New, new in-app
  purchases and "submit for review": done by the release desk workflow, not
  by driving Chrome or the PC.
- The record of each release (what Nick said Yes to) is
  `releases/cook/<version>/request.json` in the release repository.

## Still on the App Store Connect website (Nick signed in)

App Privacy answers, answering App Review messages, agreements and the key
itself.

## Rules kept

- Merge, build and submit still need Nick's word; his one Yes card per
  release covers all three for exactly what it lists.
- The key's text never appears in this repository, a chat or a log.
