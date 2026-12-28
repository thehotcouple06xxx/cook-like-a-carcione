# Release schedule - Cook Like a Carcione (APP-004)

Dates APPROVED by the owner on 2026-12-11. What goes into each build is as written below; items marked PROPOSED are not built yet.

| Date | What | Build? | Status |
| --- | --- | --- | --- |
| Tue 19 Jan 2027 | 1.1 build: import a recipe from a website link (ROADMAP 8b), iPad pass, VoiceOver and large-text pass (row 11), Founding Family fixes (PROPOSED) | 1 build | Approved date |
| Fri 19 Feb | Research on import from a photo or video, with costs (ROADMAP 8c) | No build | Approved |
| Tue 16 Mar | 1.2 build: photo or video import if affordable, step timers, thaw and marinate reminders (PROPOSED) | 1 build | Approved date |
| Tue 18 May | 1.3 build: week planner, US or metric units, leftovers mode (PROPOSED) | 1 build | Approved date |
| Tue 20 Jul | 1.4 build: chosen from user ideas | 1 build | Approved date |

Open question for the owner: may new recipes from the Cooking project go out over the air, or only with a build?

## How it runs (APPROVED by the owner 2026-12-11, decision card "Approve all rows, start the desk")

A daily scheduled task, the release desk (10:43 AM Pacific, in the project thread "Plan release schedule for all apps"),
works the all-app calendar: https://claude.ai/artifact/3GesgirhGJvoovXQisLyEr (the place to view and approve; this
file is the record in the repository).

- 3 weeks before a date: prep starts (review picture and store note for a season set; branch, `npm run validate` and
  an Expo Go link for a build).
- 1 week before: one message to the owner with what is ready, the words he must give and the cost.
- On the date: one reminder if his word has not come.
- After: Apple approval and the on-sale or event day are checked, then the row is marked Done.
- Every Monday: a short list of this week and next.

Builds, merges, submits and over-the-air updates still happen only on the owner's word, every time. Over the air:
fixes, wording and small tuning only, never new features. Build cost: about $2 per iOS build (medium machine) from the
Expo Starter plan's $45 monthly credit (prices read 2026-12-10 on expo.dev/pricing).

Contents marked PROPOSED still need the owner's yes to the batch before it is built. Keep this file in step with the
calendar page in the same pull request as any date change.
