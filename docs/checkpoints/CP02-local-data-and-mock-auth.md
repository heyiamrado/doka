# CP02 — Local Data Layer & Mock Auth

**Phase A — mobile app first.** No backend yet. Every screen talks to a repository *interface*; in Phase A the implementation is local (seeded demo data saved on the device). Phase B swaps in Supabase repositories without touching screens. See [ADR-0006](../adr/0006-frontend-first-local-repositories.md).

**Goal:** the data plumbing every later screen uses, plus sign-in screens backed by a fake auth.

## Read first
- [ADR-0006 Frontend first](../adr/0006-frontend-first-local-repositories.md)
- [02 Domain model → Entities](../02-domain-model.md)
- [04 Design patterns → Repository, View-model hook](../04-design-patterns.md)
- [06 Data flow → Query keys, Repository contracts](../06-data-flow-and-api.md)

## Tasks
1. `src/lib/local-db/`: a single zustand store holding all entity tables (`trips`, `members`, `days`, `stops`, `places`, `expenses`, `shares`, `settlements`, …), persisted with `zustand/middleware` `persist` on `expo-sqlite/kv-store`.
2. `seed.ts`: demo user "Jane Traveler", 2 friends, one active trip "Tokyo 2027" (5 days, ~12 stops on real Tokyo coordinates), one past trip, one upcoming trip. `resetToSeed()` exposed in a dev menu on the Profile tab.
3. `src/lib/local-db/latency.ts`: optional artificial delay (150–400 ms) so loading states are real.
4. Repository interfaces per feature in `features/*/data/*-repository.ts` (types only), and `Local*Repository` implementations next to them.
5. `src/lib/repositories.ts`: one place that picks implementations (`local` now, `supabase` in Phase B).
6. TanStack Query client + provider in root layout; `tripKeys` factory.
7. Mock auth: `LocalAuthRepository` (any email + password ≥ 6 chars signs in as the demo user; sign up creates a local profile). Session kept in `expo-secure-store`.
8. `(auth)` screens: welcome, sign-in, sign-up (react-hook-form + zod); root auth gate.
9. Profile tab: name, home currency, sign out, "Reset demo data".

## Acceptance criteria
- [ ] Sign in → Trips tab; kill app → still signed in; sign out → welcome.
- [ ] Data edits survive app restart; "Reset demo data" restores the seed.
- [ ] No screen imports `local-db` directly (only repositories do).

## Out of scope
Supabase, network, real auth (CP12).
