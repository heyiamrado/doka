# CP00 — Project Setup & Tooling

**Goal:** an empty but correctly configured Expo app that runs on the phone via Expo Go, with lint, typecheck, tests and folder skeleton.

## Read first
- [03 System architecture → Tech stack](../03-system-architecture.md)
- [08 Project structure & conventions](../08-project-structure-and-conventions.md)

## Tasks
1. `npx create-expo-app@latest trip-planner --template default` inside `~/projects` (keep the existing `docs/` folder: create in a temp dir and move files in, or create first and move `docs/` in).
2. Remove template demo screens; keep Expo Router entry. Routes live in `src/app/` (SDK 58 template default).
3. Convert `app.json` → `app.config.ts` with `scheme: 'tripwithdoka'`, name, slug, bundle ids, plugins placeholder.
4. `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, path alias `@/*` → `src/*`, `types: ["jest", "node"]` (TypeScript 6 no longer auto-includes `@types`).
5. Install base deps (use `npx expo install` for Expo packages):
   `@tanstack/react-query zustand zod react-hook-form @hookform/resolvers expo-sqlite expo-secure-store @react-native-community/netinfo @shopify/flash-list expo-image expo-haptics expo-crypto` and dev: `jest jest-expo @testing-library/react-native @types/jest @types/node prettier @expo/ngrok`. Ids come from `randomUUID()` in `expo-crypto` (`src/lib/ids.ts`).
6. Create folder skeleton from doc 08 (empty `index.ts` where needed).
7. Add scripts: `start`, `start:tunnel` (`expo start --tunnel`), `lint`, `typecheck` (`tsc --noEmit`), `test`.
8. Jest config with `jest-expo` preset; one sample test in `src/domain` passing.
9. `src/lib/env.ts` reading `EXPO_PUBLIC_*` vars via zod; `.env.example` committed, `.env.local` git-ignored.
10. Add root `CLAUDE.md` (already provided) and `git init`, first commit.

## Acceptance criteria
- [ ] `npm run start:tunnel` → app opens in Expo Go on phone showing a placeholder screen.
- [ ] `npm run typecheck`, `npm run lint`, `npm test` all pass.
- [ ] Folder skeleton matches doc 08.

## Out of scope
Any UI design, backend, or features.
