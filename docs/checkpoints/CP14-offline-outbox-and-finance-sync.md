# CP14 — Offline Outbox & Finance Sync

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

**Goal:** expenses and settlements on the server, safe offline, with real FX rates.

## Read first
- [03 System architecture → Offline-first strategy](../03-system-architecture.md)
- [04 Design patterns → Command + Outbox](../04-design-patterns.md)
- [06 Data flow → Offline write flow, Outbox, FX rules](../06-data-flow-and-api.md)
- [05 Database schema → Finance](../05-database-schema.md)
- [ADR-0002 Offline outbox](../adr/0002-offline-outbox.md)

## Tasks
1. `src/lib/db/sqlite.ts` local tables (`outbox`, `fx_cache`, `budget_alerts_sent`).
2. Outbox store, processor (mutex, AppState/NetInfo triggers, backoff, per-trip FIFO, upload lane, auth pause), typed handlers.
3. Query cache persistence to SQLite; `useConnectivity`, offline banner, `SyncBadge`, sync-issues sheet.
4. Migration `0004_finance`: expenses, shares, settlements, `fx_rates`, `upsert_expense`, `member_balances`, RLS, `receipts` bucket.
5. Edge Function `fx-rate`; `SupabaseFxRepository` with cache fallback.
6. `SupabaseExpenseRepository` writing through the outbox; handlers `expense.upsert`, `expense.delete`, `settlement.upsert`, `receipt.upload`.
7. pgTAP using CP05 fixtures; client vs server balances agree.

## Picked up from Phase A ([ADR-0007](../adr/0007-ui-first-phase-a.md))
- Money engine from the old CP05: conversion with half-even rounding, split strategies with largest remainder, balances, settle-up, budget summary, doc 09 cases, coverage ≥ 90 %.
- Live FX rates.

## Status
- Step 1 done (2026-12-20): **money on the API**. Migration `0016_finance` (expenses, expense shares, settlements; no Postgres functions: the API service checks and writes in one transaction). Routes in the server README; live topic `money`. Repeat-safe on ids made on the phone; newest `updatedAt` wins; a traveler with money can't be removed from the trip. 10 new API tests (139 total).
- Step 2 done (2026-12-20): **outbox in the app** (`src/lib/outbox`, persisted in the kv store, drain with one runner, per-trip order, backoff, failed state, auth pause; triggers: start, foreground, network back, after enqueue, every 30 s while waiting). `apiMoney` saves locally then queues `expense.upsert` / `expense.delete` / `settlement.upsert`; reads merge the server with what's still waiting. Test: 3 expenses offline → sent once each when back, no duplicates. Migration `0017_spent_local`. 183 app tests.
- Step 3 done (2026-12-20): **sync status**. Trip header sync pill (not synced / offline / syncing); the Sync issues sheet (Profile → Sync issues, or tap the pill) lists refused changes with Try again and Discard. Offline is NetInfo `isInternetReachable === false`. The query cache isn't persisted separately: money screens read the local DB, which is already saved on the phone. 184 app tests.
- Step 4 done (2026-12-20): **live FX rates** from ExchangeRate-API's free endpoint through `GET /api/v1/fx` (migration `0018_fx_rates`, 12-hour copy, last rate when down); the app remembers the last rate per pair for offline saves and keeps a saved expense's rate on edits. Credit line in Profile. 144 API tests, 188 app tests.
- Step 5 done (2026-12-20): **receipt photos** upload through the outbox to the private bucket (`POST/DELETE …/expenses/:id/receipt`, migration `0019_receipts`). Found and fixed: deleting a trip with expenses failed (500) on the member foreign keys; migration `0020` + the trip delete clears money first. 147 API tests, 190 app tests.
- **CP14 done 2026-12-21** (owner sign-off on the phone).
- Not built from the task list: separate SQLite tables (kv store used, see doc 06), query cache persistence (screens read the saved local DB), a parallel upload lane (receipts go in trip order), half-even rounding, Postgres functions / pgTAP (service + Vitest).

## Acceptance criteria
- [x] Airplane mode: add 3 expenses, restart, reconnect → synced, no duplicates. (Owner check on the phone 2026-12-21: 3 expenses in Trip to Kampot reached the server once each with their shares. The phone reaches the dev server over USB, which airplane mode doesn't cut, so the offline part is covered by `api-money-repository.test.ts` and the repeat-safe PUT tests; the outbox is saved on the phone; on-phone run still open.)
- [x] Permanently failing command visible in Sync issues and discardable (drain test marks it failed; the sheet's Try again / Discard; on-phone look still open).
- [x] CP06/CP07 acceptance criteria still pass (owner check 2026-12-21). (Money screens unchanged and still update at once because saves go to the local DB first; their on-phone checks stay open.)
