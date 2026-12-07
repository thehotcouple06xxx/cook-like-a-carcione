# Cook Like a Carcione (APP-004)

An iPhone and iPad cookbook: 355 family recipes with a photo each, batch scaling,
cooking for one, swaps, and a step-by-step cook mode that keeps the screen awake.
Everything works offline and stays on the device.

- Start with `CLAUDE.md`, then `DECISIONS.md` and `ROADMAP.md`.
- Stack: Expo SDK 58, React Native, TypeScript, Expo Router.
- Layout: `content/` (recipes and photos from the Cooking project, never hand-edited),
  `src/core/` (pure rules with tests), `src/data/`, `src/state/`, `src/ui/`, `src/app/`
  (screens), `content-pipeline/` (the Cooking project's scripts, kept for reference).

## Commands

    npm install
    npm run validate        # content check, lint, type check, tests, iOS bundle export
    npm run content         # after new recipes or photos arrive
    npx expo start --go --lan --port 8084   # try it on a phone in Expo Go
