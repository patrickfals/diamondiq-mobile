DiamondIQ is an Expo/React Native app written in TypeScript. It replays MLB at-bats pitch by pitch on mobile and web. Prioritize mobile-first design, performance, accessibility and spoiler-free playback.

## Working Mode

- **Coach first.** Explain the plan, ask Patrick to predict behavior and let him write the code and tests. Give hints before full solutions. Write implementation code only when explicitly asked.
- Stay within the assigned ticket. Record unrelated findings as follow-ups.
- Inspect the affected files first. For multi-file changes, propose a plan and wait for approval before editing.
- Ask before changing scope, architecture, dependencies or API contracts.

## Expo SDK — Check the Installed Version

Before changing an Expo, EAS or React Native API, follow these steps.

1. Read the major version of `expo` in `package.json`.
2. Check the matching SDK documentation at `https://docs.expo.dev/versions/v<major>.0.0/`.
3. For other Expo topics, use https://docs.expo.dev/llms.txt to find the relevant page. Verify the API before using it.

## Commands

Use **npm** and keep `package-lock.json` synchronized with `package.json`. Choose the commands that fit the task and platform.

```bash
npm ci                          # Install from the lockfile in a clean environment
npm start                       # Start the Expo development server
npm run web                     # Open the web app
npm run android                 # Run on Android
npm run ios                     # Run on iOS
npx expo install <package>      # Install an SDK-compatible package
npm test                        # Run Jest
npm run typecheck               # Check TypeScript without emitting files
npx expo export --platform web  # Build the web app for deployment
```

Review compatibility before applying dependency fixes. Configure generated native projects through `app.json` and config plugins.

Lint is currently unconfigured. Report the gap and leave setup to its own ticket.

## Navigation & Project Structure

- `index.ts` registers `App.tsx`, which renders `src/screens/AtBatScreen.tsx`. The app does not currently use Expo Router.
- Keep screens in `src/screens/`, reusable UI in `src/components/` and stateful logic in `src/hooks/`.
- Keep reviewed commentary and traces in `src/data/`, shared colors in `src/theme/`, types in `src/types/` and helpers in `src/utils/`.
- Preserve native behavior and the centered web replay column with its 430 px maximum width.
- Give controls accessible names. Use `accessibilityLabel` for icon-only actions. Check touch targets, keyboard access and layouts on narrow and wide screens.

## API & Spoiler Protection

The FastAPI backend lives in the separate `diamondiq-api` repository. The featured replay calls `fetch(API_URL)` in `src/screens/AtBatScreen.tsx`. Update the request below when the client changes.

```http
GET https://diamondiq-api.onrender.com/games/777245/at-bats/8
```

- `src/types/atbat.ts` defines `AtBat`, `Pitch`, `BatterStats` and `PitcherStats`. Handle omitted or null stats. Never invent missing values.
- The client receives the full at-bat. Keep unrevealed pitches out of the UI, accessibility text, commentary and logs. Reveal the outcome only after a nonempty replay finishes.
- Preserve server-side signed snapshot authorization for agent evidence.
- Treat `EXPO_PUBLIC_` variables as public. Keep secrets and signing keys out of these variables, client code and logs.
- Keep coding instructions separate from baseball agent prompts. Get approval before editing or regenerating reviewed commentary and trace caches.

## Replay & Testing

- Keep playback logic in `src/hooks/useReplayEngine.ts`. Start at 0–0, then read `count_after_pitch` from the last revealed pitch. An empty pitch list is incomplete.
- Use Jest with **Arrange, Act, Assert**. Reuse `createPitch` in `src/hooks/__tests__/useReplayEngine-test.ts`.
- Cover boundaries and add regression tests for fixes. Never weaken assertions. Restore intentional mutations before staging.
- **Switching at-bats.** Replace the pitch array during playback. Verify that `revealedCount` resets to `0`, `isPlaying` becomes `false` and the old timer cannot reveal a pitch.
- Use Jest fake timers and a compatible hook harness. Check available tooling before adding packages.
- **Refreshing the same at-bat.** Test this separately. The hook restarts on a new array reference. Keep the active array stable when a background refresh should preserve playback.

## Git & Validation

Use a scoped branch. Preserve line endings and avoid reformatting unrelated files.

1. **Before staging**, run `npm test` and `npm run typecheck`. Review the diff, whitespace and working tree.
2. **For UI, dependency or build configuration changes**, also run `npx expo export --platform web`. Check the affected flow on web and relevant mobile platforms. Keep generated output out of the commit.
3. **After staging only the intended files**, review the staged diff and check whitespace again.
4. **After committing**, verify the working tree and recent commits.

```bash
git --no-pager diff             # Review unstaged changes
git diff --check                # Check unstaged whitespace
git status --short              # Check changed and untracked files

git --no-pager diff --staged    # Review exactly what will be committed
git diff --staged --check       # Check staged whitespace

git status                      # Verify the working tree after committing
git log -2 --oneline            # Confirm the latest commits
```

Report changed files, actual results, skipped checks and remaining risks. **Never claim successful validation without evidence.**

Get explicit approval before publishing a branch, merging or deploying.
