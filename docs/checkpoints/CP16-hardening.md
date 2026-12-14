# CP16 — Hardening: Quality, Performance, Accessibility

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
- Budget alert notifications with `expo-notifications`.

## Acceptance criteria
- [ ] Definition of Done checklist (doc 09) holds for the whole app.
- [ ] 5 Maestro flows green.
- [ ] Crash-free in a 1-day real trip test.
