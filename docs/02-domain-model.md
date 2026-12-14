# 02 — Domain Model

## Bounded contexts

```
┌───────────────┐   ┌───────────────┐   ┌────────────────┐
│  Identity     │   │  Planning     │   │  Finance       │
│  Profile      │   │  Trip, Day,   │   │  Budget,       │
│  Membership   │◄──┤  Stop, Place  │◄──┤  Expense,      │
└───────────────┘   └──────┬────────┘   │  Share,        │
                           │            │  Settlement    │
                    ┌──────▼────────┐   └────────────────┘
                    │  Journey      │   ┌────────────────┐
                    │  DaySession,  │◄──┤  Gamification  │
                    │  TrackPoint,  │   │  CheckIn,      │
                    │  Leg, Photo   │   │  PointsLedger, │
                    └───────────────┘   │  Badge         │
                                        └────────────────┘
```

Each context maps to one folder under `src/features/` (see doc 08).

## Entity relationship diagram

```mermaid
erDiagram
  PROFILE ||--o{ TRIP_MEMBER : joins
  TRIP ||--o{ TRIP_MEMBER : has
  TRIP ||--o{ DAY : has
  DAY ||--o{ STOP : contains
  PLACE ||--o{ STOP : "visited as"
  TRIP ||--o{ BUDGET_CATEGORY : has
  TRIP ||--o{ EXPENSE : has
  EXPENSE ||--o{ EXPENSE_SHARE : "split into"
  TRIP_MEMBER ||--o{ EXPENSE_SHARE : owes
  TRIP_MEMBER ||--o{ EXPENSE : paid
  STOP |o--o{ EXPENSE : "actual cost of"
  TRIP ||--o{ SETTLEMENT : has
  TRIP ||--o{ DAY_SESSION : has
  DAY_SESSION ||--o{ TRACK_POINT : records
  DAY_SESSION ||--o{ LEG : "split into"
  LEG ||--o{ PHOTO : shows
  TRIP ||--o{ CHECK_IN : has
  PLACE ||--o{ CHECK_IN : at
  CHECK_IN ||--o{ POINTS_ENTRY : awards
  PROFILE ||--o{ USER_BADGE : earns
  BADGE ||--o{ USER_BADGE : "awarded as"
```

## Entities

| Entity | Key fields | Notes |
|--------|------------|-------|
| `Profile` | id (= auth uid), display_name, avatar_url, home_currency | 1:1 with auth user |
| `Trip` | id, name, destination_place_id, start_date, end_date, base_currency, status, cover_url, invite_code, created_by | Aggregate root for Planning |
| `TripMember` | id, trip_id, user_id (nullable), guest_name, role | Guests allow splitting with people without the app |
| `Day` | id, trip_id, date, index, title | Generated from date range |
| `Place` | id, provider, provider_id, name, location (geography point), category, radius_m | Cached from place provider; shared across trips |
| `Stop` | id, day_id, place_id, position, planned_time, duration_min, notes, expected_cost_minor, category, visit (arrived / skipped, null = planned) | `position` is fractional index string for cheap reorder |
| `BudgetCategory` | id, trip_id, key, label, limit_minor (optional), extra_minor (planned costs outside stops) | Defaults: food, transport, stay, tickets, shopping, other (same keys as expense categories) |
| `Expense` | id, trip_id, title, category, amount_minor, currency, fx_rate, base_amount_minor, paid_by_member_id, stop_id?, spent_at, receipt_path?, split_method | Aggregate root for Finance |
| `ExpenseShare` | expense_id, member_id, share_minor, raw_value | raw_value keeps the %, shares or exact input |
| `Settlement` | id, trip_id, from_member_id, to_member_id, amount_minor, settled_at | |
| `DaySession` | id, trip_id, user_id, day_id, started_at, ended_at, status | One active per user |
| `TrackPoint` | id, session_id, recorded_at, location, accuracy_m, speed | Append-only, batched |
| `Leg` | id, session_id, index, started_at, ended_at, start_check_in_id?, end_check_in_id?, distance_m, simplified_path (geography linestring) | Derived; recomputed on check-in / session end |
| `Photo` | id, trip_id, user_id, session_id?, stop_id?, leg_id?, location, taken_at, storage_path, width, height, caption | Journey photos carry session_id; Plan stop moments carry stop_id |
| `CheckIn` | id, trip_id, user_id, place_id, stop_id?, location, accuracy_m, checked_in_at, status | status: `pending` (offline) → `verified` / `rejected` |
| `PointsEntry` | id, user_id, trip_id, check_in_id?, rule_key, points, created_at | Append-only ledger |
| `Badge` / `UserBadge` | key, title, icon, criteria / user_id, badge_key, trip_id?, earned_at | |

## Value objects

| Value object | Shape | Rules |
|--------------|-------|-------|
| `Money` | `{ amountMinor: number; currency: CurrencyCode }` | Integer only; ops only between same currency; `convert(rate)` rounds half-even |
| `GeoPoint` | `{ lat: number; lng: number }` | lat ∈ [-90, 90], lng ∈ [-180, 180] |
| `DateRange` | `{ start: ISODate; end: ISODate }` | start ≤ end, max 90 days |
| `SplitInput` | discriminated union by method | Validated by split strategy |

## Invariants

1. Sum of `ExpenseShare.share_minor` == `Expense.base_amount_minor`.
2. `Expense.base_amount_minor` == round(`amount_minor` × `fx_rate`) with currency minor-unit adjustment.
3. Sum over a trip of all member balances == 0.
4. A user has at most one `DaySession` with status `active`.
5. A `CheckIn` awards points only once and only when `verified`.
6. `PointsEntry` rows are never updated or deleted (corrections are new negative entries).
7. Stops belong to a day within the trip's date range.

## State machines

### Trip

```mermaid
stateDiagram-v2
  [*] --> planning
  planning --> active: start trip (on/after start date or manual)
  active --> completed: end trip / after end date
  completed --> active: reopen (owner)
  completed --> archived
  archived --> completed: unarchive
```

Allowed actions per state:

| Action | planning | active | completed | archived |
|--------|:-------:|:------:|:---------:|:--------:|
| Edit itinerary | ✅ | ✅ | ❌ | ❌ |
| Log expense | ✅ | ✅ | ✅ | ❌ |
| Day session / tracking | ❌ | ✅ | ❌ | ❌ |
| Check-in | ❌ | ✅ | ❌ | ❌ |
| Settle up | ✅ | ✅ | ✅ | ❌ |
| Replay journey | ❌ | ✅ | ✅ | ✅ |

### Day session

```mermaid
stateDiagram-v2
  [*] --> active: Start day
  active --> paused: Pause
  paused --> active: Resume
  active --> ended: End day
  paused --> ended: End day
  ended --> [*]
```

### Check-in

```mermaid
stateDiagram-v2
  [*] --> pending: created on device
  pending --> verified: server validates
  pending --> rejected: too far / mocked / duplicate
  verified --> [*]
  rejected --> [*]
```

## Ubiquitous language

- **Trip** — the whole travel plan and its record.
- **Day** — a calendar date inside the trip.
- **Stop** — a planned visit to a place on a day.
- **Expected** — planned cost; **Actual** — logged expense; **Variance** — actual − expected.
- **Share** — portion of an expense a member owes.
- **Balance** — what a member paid minus what they owe (positive = is owed).
- **Settle up** — record a transfer to reduce balances.
- **Day session** — an explicit period where the route is recorded.
- **Leg** — part of a route between two check-ins.
- **Check-in** — proof you were at a place; earns points.
