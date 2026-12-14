# ADR-0006 — Build the mobile app first on local repositories

- Status: Accepted
- Date: 2026-12-14

## Context
We want to see and use the app on the phone as early as possible, and to settle screens and flows before investing in backend, sync and security. The original plan built backend and offline infrastructure before most UI.

## Decision
- **Phase A (CP00–CP11):** build the whole mobile app against repository interfaces with `Local*Repository` implementations: a persisted zustand store (`expo-sqlite/kv-store`) seeded with realistic demo data. Auth is mocked. Place search uses `MockPlacesProvider`; FX uses a static rate table; points are decided by the local rules engine.
- **Phase B (CP12–CP15):** add Supabase and swap implementations in `src/lib/repositories.ts`, feature by feature. Screens and hooks should not change.
- **Phase C (CP16–CP17):** hardening, dev build, background location, release.

## Consequences
- Repository interfaces must be designed carefully up front (async, return domain types, throw `AppError`) so the swap is mechanical.
- Domain logic (money, split, budget, points, legs) is written once in Phase A and reused unchanged.
- Some Phase A features are "single device" until Phase B (invites, leaderboard with real friends, server anti-cheat).
- Dev-menu helpers (reset seed, simulated walk, teleport) make the app testable at a desk.

## Alternatives considered
- **Backend first** (original order): slower to see results; UI changes later would force schema churn.
- **Hard-coded mock data in screens**: faster for a day, but would have to be rewritten; repositories avoid that.
