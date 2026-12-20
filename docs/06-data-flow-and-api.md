# 06 — Data Flow & API

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

## Query keys (single factory per feature)

```ts
export const tripKeys = {
  all: ['trips'] as const,
  list: () => [...tripKeys.all, 'list'] as const,
  detail: (id: string) => [...tripKeys.all, id] as const,
  days: (id: string) => [...tripKeys.detail(id), 'days'] as const,
  stops: (id: string) => [...tripKeys.detail(id), 'stops'] as const,
  members: (id: string) => [...tripKeys.detail(id), 'members'] as const,
  expenses: (id: string) => [...tripKeys.detail(id), 'expenses'] as const,
  balances: (id: string) => [...tripKeys.detail(id), 'balances'] as const,
  budget: (id: string) => [...tripKeys.detail(id), 'budget'] as const,
  sessions: (id: string) => [...tripKeys.detail(id), 'sessions'] as const,
  photos: (id: string) => [...tripKeys.detail(id), 'photos'] as const,
  checkIns: (id: string) => [...tripKeys.detail(id), 'check-ins'] as const,
  leaderboard: (id: string) => [...tripKeys.detail(id), 'leaderboard'] as const,
};
```

Invalidating `tripKeys.detail(id)` refreshes everything for one trip.

## Repository contracts

| Repository | Methods |
|------------|---------|
| `AuthRepository` | `signUp`, `signIn`, `signOut`, `getSession`, `onAuthChange` |
| `ProfileRepository` | `get`, `update`, `checkUsername`, `setAvatar`, `removeAvatar` |
| `TripRepository` | `list`, `get`, `findByCode → { trip, members } \| null`, `create`, `update`, `setStatus`, `remove`, `join`, `members`, `addGuest`, `setRole(tripId, memberId, role)`, `removeMember(tripId, memberId)` |
| `ItineraryRepository` | `days`, `stops`, `places`, `addStop(tripId, input)`, `updateStop(tripId, id, changes)`, `removeStop(tripId, id)`, `restoreStop(stop)`, `reorder(tripId, dayId, ids)` — `apiItinerary` when the API is on |
| `PlacesRepository` | `search`, `details`, `nearby`, `ensurePlace(summary) → Place` |
| `BudgetRepository` | `categories`, `upsertCategory`, `setTotal` |
| `ExpenseRepository` | `list`, `upsert(expense, shares)`, `softDelete`, `balances`, `settlements`, `upsertSettlement` |
| `FxRepository` | `rate(base, quote, date)` |
| `JourneyRepository` | `sessions`, `startSession`, `endSession`, `appendPoints`, `legs(sessionId)`, `photos(tripId)`, `upsertPhoto`, `uploadPhoto` |
| `CheckInRepository` | `checkIn(dto)`, `list(tripId)`, `leaderboard(tripId)`, `myPoints`, `myBadges` |

Repositories return **domain types**, throw typed `AppError` (`network`, `auth`, `forbidden`, `validation`, `conflict`, `unknown`).

## Read flow

```mermaid
sequenceDiagram
  participant S as Screen
  participant H as useExpenses (hook)
  participant Q as QueryClient
  participant R as ExpenseRepository
  participant DB as Supabase
  S->>H: render
  H->>Q: useQuery(tripKeys.expenses(id))
  Q-->>S: cached data (persisted, instant)
  Q->>R: list(tripId) if stale
  R->>DB: select ... where trip_id
  DB-->>R: rows
  R-->>Q: Expense[] (mapped)
  Q-->>S: re-render
```

## Offline write flow (outbox)

```mermaid
sequenceDiagram
  participant S as AddExpense screen
  participant H as useSaveExpense
  participant Q as QueryClient
  participant O as Outbox (SQLite)
  participant P as OutboxProcessor
  participant DB as Supabase RPC
  S->>H: submit(form)
  H->>H: createExpense() factory + split strategy
  H->>Q: setQueryData (optimistic, syncState=pending)
  H->>O: enqueue {type:'expense.upsert', payload}
  O-->>S: done (navigate back)
  P->>O: next ready command (online)
  P->>DB: upsert_expense(expense, shares)
  alt success
    P->>O: delete command
    P->>Q: invalidate balances, budget
  else retryable error
    P->>O: attempts++, next_at = backoff
  else permanent error
    P->>O: mark failed
    P->>Q: mark item syncState=failed (UI shows retry/discard)
  end
```

### Outbox table (SQLite)

```sql
create table if not exists outbox (
  id text primary key,
  trip_id text not null,
  type text not null,
  payload text not null,
  created_at integer not null,
  attempts integer not null default 0,
  next_at integer not null,
  status text not null default 'ready',
  last_error text
);
create index if not exists outbox_ready on outbox (status, next_at, created_at);
```

### As built (2026-12-20, CP14 step 2)
- The outbox is a zustand store persisted in the expo-sqlite kv store (`outbox` key, like the local DB), not its own SQL table: it holds at most a few hundred small commands and is read whole. `src/lib/outbox`: `enqueue`, `drain(handlers)`, `useOutbox`.
- A command is `{ tripId, type, key, body }`; a new command for the same key replaces one still waiting (edit twice offline → one request; delete before sending → only the delete).
- Permanent errors: `validation` (400 / 422), `forbidden`, `not-found`, `conflict` → `failed`, the queue moves on. `auth` stops the run until the next trigger. Network and 5xx retry with the backoff below; a waiting command holds back later ones of the same trip only.
- Money handlers live in `api-money-repository.ts` (`moneyCommands`); `useMoneySync` in the root layout starts it while signed in and refreshes that trip's money screens after a run.
- Reads: the money screens read the local DB after a pull of `/expenses` and `/settlements` (one pull per trip at a time; offline → the local copy).
- Receipts (step 5): after `expense.upsert`, a changed local photo queues `receipt.upload` (multipart POST); a removed one queues `receipt.delete`; deleting the expense drops a waiting upload. A photo file that's gone fails permanently (“The photo is no longer on this phone.”).

### Processor rules

- Triggers: app start, app foreground, NetInfo `isInternetReachable` → true, after enqueue, every 30 s while items are pending.
- One runner at a time (in-memory mutex).
- FIFO per trip; `photo.upload` may run in parallel (max 2) since it's the slow one.
- Backoff: `min(2^attempts × 2 s, 10 min)` with ±20 % jitter.
- Permanent errors: `validation`, `forbidden`, `shares_do_not_sum` → `failed`, surface in a "Sync issues" sheet.
- `auth` error → pause processor, refresh session, resume.
- Global sync indicator in header: `synced` / `syncing n` / `n failed`.

## Realtime

```ts
supabase
  .channel(`trip:${tripId}`)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses', filter: `trip_id=eq.${tripId}` }, () =>
    queryClient.invalidateQueries({ queryKey: tripKeys.expenses(tripId) }))
  .on('postgres_changes', { event: '*', schema: 'public', table: 'check_ins', filter: `trip_id=eq.${tripId}` }, () =>
    queryClient.invalidateQueries({ queryKey: tripKeys.leaderboard(tripId) }))
  .subscribe();
```

Subscribe in `useTripRealtime(tripId)` mounted in the trip layout; unsubscribe on unmount and on background.

## RPC & Edge Function API

| Name | Kind | Input | Output |
|------|------|-------|--------|
| `join_trip` | RPC | `{ code }` | `{ trip_id }` |
| `upsert_expense` | RPC | `expense jsonb, shares jsonb` | void |
| `check_in` | RPC | `CheckInDTO` | `{ status, reject_reason?, points[], badges[] }` |
| `rebuild_legs` | RPC | `session_id` | `Leg[]` |
| `trip_leaderboard` | RPC | `trip_id` | `{ member_id, display_name, points, check_ins }[]` |
| `budget` | `GET/PUT /api/v1/trips/:tripId/budget` (2026-12-20) | `{ total?, rows }` | `BudgetCategory[]`; live topic `budget` |
| `places-search` | Edge Fn → `GET /api/v1/places/search` (2026-12-17; since 2026-12-20 our own DokaTrip + OpenStreetMap places first, best name match then nearest, up to 8; the provider only below 3 matches) | `{ q, lat?, lng?, countries?, session }` | `PlaceSuggestion[]` |
| `places-details` | Edge Fn | `{ providerId }` | `PlaceDetails` (also upserts into `places`) |
| `places-nearby` | Edge Fn | `{ lat, lng, radius }` | `PlaceSummary[]` |
| `fx-rate` | Edge Fn | `{ base, quote, date }` | `{ rate, asOf }` (cached in `fx_rates`) |

Edge Functions validate input with zod, require a valid JWT, and rate-limit per user (simple counter table).

## FX conversion rules

As built (2026-12-20, CP14 step 4):
- Source: ExchangeRate-API's open access (`FX_URL`, default `https://open.er-api.com/v6/latest`): free, no key, 166 currencies including KHR, updated once a day, attribution required (Profile shows “Rates By Exchange Rate API”). Historical rates need a paid plan, so the rate is today's rate when the expense is first saved, not the `spent_at` day's.
- `GET /api/v1/fx?base=USD&quote=KHR` → `{ rate, asOf }`. The server stores every quote of a base in `fx_rates` and asks the source again after 12 hours; source down → the last stored rate; never seen → 502 `fx_unavailable`; unknown code → 422 `unknown_currency`.
- The app remembers the last rate per pair (`fx-rates` store). Offline it uses that, else the built-in demo rate, else asks you to connect once. No `fxEstimated` flag and no re-rating before upload: a rate is never changed after saving, and an edit keeps the stored rate while the currency stays the same.
- Rounding stays `Math.round` in `convert` (the planned half-even rounding is not built).

Planned:

- Rate fetched when the expense is created (date = `spent_at` date), stored on the expense (`fx_rate`). Never recomputed later.
- Offline: use last cached rate for the pair from SQLite; mark `fxEstimated = true`; outbox handler refreshes the rate before upload if the expense is still pending.
- `base_amount_minor = roundHalfEven(amount_minor × rate × 10^(baseExp − quoteExp))`.
