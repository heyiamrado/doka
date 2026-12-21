# CP16 — Hardening: Quality, Performance, Accessibility

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

**Goal:** make v1 shippable.

## Read first
- [09 Testing & quality](../09-testing-and-quality.md) (all)
- [01 Requirements → Non-functional](../01-requirements.md)
- [07 UI → Accessibility checklist, empty/error/loading](../07-ui-ux-design-system.md)

## Tasks
1. Sentry integration (`@sentry/react-native`), error boundary per tab, no PII in events.
2. Audit every screen for loading/empty/error states.
3. Accessibility pass (VoiceOver + TalkBack): money phrases, labels, map list alternatives, reduced motion.
4. Performance: FlashList everywhere lists can exceed 30 items, memoised map overlays, image sizes, startup profiling (< 2.5 s).
5. Seed data (`supabase/seed.sql`) for demo account.
6. Maestro E2E golden flows (doc 09) — requires a dev build; can be done right after CP17 step 1.
7. Account & data deletion flows (doc 10).
8. Strings centralised in `src/i18n/strings.ts`.

## Picked up from Phase A ([ADR-0007](../adr/0007-ui-first-phase-a.md))
- Budget alert notifications with `expo-notifications` — done 2026-12-21 together with nearby stop alerts (geofencing, ADR-0015).

## Status
Owner's scope (2026-12-21): crashes and errors, server limits, database backups and indexes, accessibility / performance passes and an API security review.
- Step 1 done (2026-12-21): per-account limits, 30 check-in attempts an hour and 300 image uploads an hour (429 `rate_limited`).
- Step 2 done (2026-12-21): crash reports (Sentry, off without `EXPO_PUBLIC_SENTRY_DSN`, no PII) and a friendly error screen on every route (Try again / Go to my trips) instead of one error taking down the app.
- Step 3 done (2026-12-21): nightly database backups (`server/scripts/backup.sh`: checked dump, 14 days kept, optional off-server S3 copy; restore tested with identical row counts) and indexes on every foreign key that lacked one (migration `0024`).
- Step 4 (checks), part 1 (2026-12-21): money spoken as full phrases, reduced motion confirmed, Split expenses on FlashList; lists that stay short (stops per day, 12 nearby places) keep plain views. Startup time is measured on the release build in CP17.
- Step 4, part 2 (2026-12-21): API security review (independent reviewer) — no high findings; 2 medium and 7 low fixed (see `server/README.md` → Security review). 172 API tests, 207 app tests.
- Step 5 (2026-12-21): the 5 Maestro golden flows written in `e2e/` and syntax-checked; Maestro + Java 17 installed on Windows; `npm run e2e` (doc 09). First run on the phone next.

## Acceptance criteria
- [ ] Definition of Done checklist (doc 09) holds for the whole app.
- [ ] 5 Maestro flows green.
- [ ] Crash-free in a 1-day real trip test.
