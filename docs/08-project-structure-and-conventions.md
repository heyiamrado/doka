# 08 — Project Structure & Conventions

## Repository layout

```
trip-planner/                    (repo folder; app name TripWithDoka)
├─ src/
│  ├─ app/                       Expo Router routes ONLY (every file is a route; thin)
│  ├─ screens/                   screen bodies rendered by routes once they outgrow the route file
│  ├─ domain/                    Shared value objects: money, geo-point, date-range, result
│  ├─ features/
│  │  ├─ auth/        { data, hooks, ui }
│  │  ├─ planning/    { domain, data, hooks, ui }     trips, days, stops, places, members
│  │  ├─ finance/     { domain, data, hooks, ui }     budget, expenses, split, settlements, fx
│  │  ├─ journey/     { domain, data, hooks, ui }     sessions, track points, legs, photos, replay
│  │  └─ gamification/{ domain, data, hooks, ui }     check-ins, points, badges, leaderboard
│  ├─ lib/
│  │  ├─ api/                    fetch client, auth client (Better Auth Expo)
│  │  ├─ query/                  query client, persister, keys
│  │  ├─ outbox/                 sqlite store, processor, handlers
│  │  ├─ location/               LocationService facade, filters
│  │  ├─ media/                  MediaService: capture, exif, compress, upload
│  │  ├─ places/                 PlacesProvider adapter + implementations
│  │  ├─ ids.ts                  newId() via expo-crypto randomUUID
│  │  ├─ notifications/
│  │  └─ env.ts                  typed env access (zod)
│  ├─ ui/
│  │  ├─ theme/                  tokens.ts, use-theme.ts
│  │  ├─ map/                    map adapter + markers
│  │  └─ *.tsx                   primitives
│  └─ i18n/strings.ts
├─ server/                      Express API (own package.json, ADR-0013)
│  ├─ src/
│  │  ├─ app.ts                  express app: middleware + routes, no listen (tests import it)
│  │  ├─ index.ts                listen + graceful shutdown
│  │  ├─ env.ts                  zod-validated server env
│  │  ├─ auth.ts                 Better Auth setup (argon2)
│  │  ├─ db/                     drizzle client + schema
│  │  ├─ routes/                 paths + middleware per resource (me.ts, trips.ts, …)
│  │  ├─ controllers/            read parsed request → call service → send response
│  │  ├─ services/               business rules, queries, transactions
│  │  ├─ middleware/             auth, member(roles), validate, request id, errors
│  │  └─ schemas/                zod request schemas
│  ├─ test/                      Vitest + Supertest, one file per resource
│  ├─ drizzle/                   SQL migrations (source of truth)
│  ├─ compose.yaml               postgres + postgis (+ minio from CP15)
│  └─ .env.example
├─ e2e/                          Maestro flows
├─ docs/                         ← you are here
├─ app.config.ts
├─ eas.json
├─ AGENTS.md                     Expo template guidance (versioned docs, expo install)
└─ CLAUDE.md                     points agents to docs + current checkpoint
```

Each feature exposes a public surface via `src/features/<name>/index.ts`. Other features import only from that index, never deep paths.

## Naming

| Thing | Convention | Example |
|-------|------------|---------|
| Files | kebab-case | `expense-repository.ts`, `budget-ring.tsx` |
| Components | PascalCase | `BudgetRing` |
| Hooks | `use` + camelCase | `useTripBudget` |
| Domain functions | verb-first camelCase | `computeBalances`, `allocateEqual` |
| Types | PascalCase, no `I` prefix | `Expense`, `SplitStrategy` |
| DB | snake_case | `paid_by_member_id` |
| Query keys | `<feature>Keys` factory | `tripKeys.expenses(id)` |
| Tests | `*.test.ts` next to the file | `equal-split.test.ts` |
| Ids | `newId()` from `@/lib/ids`; domain receives it as a parameter | `createExpense({ newId, ... })` |

## Code rules

- **No comments or TODOs in code.** Names and small functions carry the meaning; decisions go into docs/ADRs.
- **Clean code:** SOLID, KISS, YAGNI.
  - One job per function, component, hook and file; depend on interfaces (repositories), not implementations.
  - Pick the simplest thing that works. Use an existing library or platform API before writing your own.
  - Build only what the current checkpoint needs: no speculative options, layers, helpers or "for later" code.
- **Naming: short and obvious.** Whole words, no cryptic abbreviations (`id`, `url`, `fx` are fine). Name by what it is, not how it works: `trip`, `stops`, `useTrips`, `saveExpense`, `Avatar` — not `tripDataObj`, `handleExpenseSaveProcess`, `AvatarComponentWrapper`. Booleans read as questions: `isActive`, `hasPhotos`, `canEdit`.
- TypeScript `strict`, `noUncheckedIndexedAccess`, no `any` outside generated types.
- Domain layer: pure functions, no React/Expo/API-client imports, 100 % deterministic (inject `now()` and id generator).
- Money: only via `src/domain/money.ts`. Lint rule bans `parseFloat`/`toFixed` in `finance/`.
- Components ≤ ~150 lines; extract subcomponents/hooks beyond that.
- Styling via theme tokens only; no raw hex colours or magic numbers in feature code.
- Use the existing primitives in `src/ui` before creating new ones.
- Errors: repositories throw `AppError`; hooks expose `{ data, error, isLoading }`; screens render `ErrorState`.
- Prefer named exports, except route files in `src/app/` which must default-export the screen. One component per file.
- Keep `StyleSheet.create` at the bottom of the component file; tests next to the file they test.
- Install Expo/native packages with `npx expo install`, never plain `npm install`.
- Dates: store UTC ISO; render with trip's destination timezone when known.

## Git workflow

- Branch per checkpoint: `cp/03-itinerary`.
- Conventional commits: `feat(finance): add percent split strategy`.
- A checkpoint PR must update `docs/PROGRESS.md`.

## Tooling

- ESLint (`eslint-config-expo`) + Prettier.
- App scripts in `package.json`: `start`, `start:tunnel`, `lint`, `typecheck`, `test`, `e2e`.
- Server scripts in `server/package.json`: `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `db:generate`, `db:migrate`, `db:studio`. After changing `server/src/db/schema.ts`, run `db:generate` and commit the SQL.

## Performance
- Judge smoothness on a **release** build (`cd android && ./gradlew assembleRelease`, or EAS `preview`), not the debug dev build: debug runs JS unoptimised with dev checks and loads it from Metro.
- Local repositories answer at once (no fake delay); the local DB is written in the background (`setItemAsync`).

## Battery
- Location: one app-wide watch (`useGpsWatch`) in battery-saver mode (Balanced accuracy, every 25 m or 15 s). A screen that needs turn-by-turn accuracy calls `usePreciseGps()` (Navigate only), which switches to best accuracy (5 m / 2 s) while it is open. The watch stops whenever the app is in the background.
- No endless animations: Doka moves for about 8 s after it appears, then rests; the map "you are here" ring pulses 3 times. Loaders and skeletons loop only while visible.
- Hidden tabs (main tabs and trip sections) use `freezeOnBlur`, so they do not re-render while you are on another tab.

## Library patches
- Third-party fixes live in `patches/` and are applied by `patch-package` on `postinstall`. Current patches remove the hook dependency lists Reanimated 4 ignores on native (they caused the "Dependencies should only be used on the web" warning) in `@gorhom/bottom-sheet`, `react-native-reorderable-list` and `react-native-zoom-toolkit`. `expo-share-intent` (Android) reads a shared file's name, size, type and image size safely instead of crashing when the sending app returns no file info, and sends `type` outside the `files` list. Re-create a patch after upgrading the library (`npx patch-package <name>`), or delete it once the library ships the fix.
