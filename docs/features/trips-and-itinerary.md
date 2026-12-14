# Feature — Trips, Itinerary & Places

Context: `src/features/planning`. Requirements: FR-TRIP-*, US-01..04.

## Create trip wizard (`trip/new`)

1. **Where** — search destination (city/country) via PlacesProvider; or skip.
2. **When** — date range picker (max 90 days).
3. **Money** — base currency (default: destination country currency, else profile home currency) and optional total budget.
4. **Who** — skip, or add guests by name; invite link shown after creation.
5. Create → server inserts trip, owner membership (trigger), days for range, default budget categories.

## Days

- Generated server-side on create, and re-synced when dates change:
  - Extending range → add days.
  - Shrinking range → days with stops are **not** deleted; show "Move stops from removed days" dialog first.

## Stops

- Add from place search (`stop/new`): results show name, address, category, distance to the previous stop.
- `ensurePlace(summary)` upserts into `places` (provider + provider_id unique) and returns our `Place`.
- Fields: planned time (optional), duration (default by category: food 60, museum 120, landmark 45, other 60), notes, expected cost (MoneyInput in base currency), category.

### Ordering with fractional indices

`position` is a string key (e.g. library `fractional-indexing`). Moving a stop between A and B computes `generateKeyBetween(A.position, B.position)` → a single-row update, no renumbering, safe for concurrent edits.

### Map view of a day

- Numbered markers in order; straight dashed lines between them (no routing API in v1).
- Tapping a marker scrolls the list to the stop.
- "Fit to day" camera on day change.

## Members & invites

- Invite code (6 chars) and deep link `tripwithdoka://join/<code>`; share via native share sheet.
- `join/[code]` route: if signed out → auth then continue; calls `join_trip` RPC; navigates into trip.
- Guests: name-only members for splitting; can later be **claimed** by a real user who joins (owner picks "This is me" mapping) so history stays.
- Roles: owner can promote/demote; viewers see everything but can't edit plan or add expenses.

## Trip status

Transitions per the state machine in doc 02.
- Prompt "Start trip?" on the start date when opening the app.
- Auto-suggest "Complete trip" the day after end date.
- Completing triggers trip summary (total spend vs budget, distance, check-ins, top photos).

## Acceptance criteria

- Creating a 5-day trip produces 5 days and 6 default budget categories.
- Reordering a stop updates exactly one row.
- A second account can join by code and sees the same itinerary within 2 s (realtime).
- A viewer cannot add or move stops (UI disabled and RLS rejects).
