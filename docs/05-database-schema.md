# 05 — Database Schema (Supabase Postgres + PostGIS)

> **2026-12-17 (CP12):** auth tables come from Better Auth in `server/src/db/schema.ts`: `users` (with `home_currency`, so there is no separate `profiles` table; read `profiles` below as `users`), `sessions`, `accounts`, `verifications`, all with uuid ids. `postgis` is enabled by the first migration. `users.username text unique` (migration `0003`) and `users.image` (Better Auth's column, holds the avatar object key in the private S3 bucket, never a public URL).
>
> **2026-12-17 (CP13 step 1):** `trips`, `trip_members` and `days` are live in `server/src/db/schema.ts` (migration `0004_trips`). Differences from the sketch below: `trips.destination text` (a place link comes with real place search), `trips.currency`, `trips.budget_minor`, `trips.origin_name` + `trips.origin geometry(Point,4326)` (stored as lng/lat; cast to geography for distances); trip ids may come from the client (idempotent create); invite codes are 6 characters from `A–Z 2–9` without `I O 0 1`, made by the server; a trip lasts at most 90 days; a partial unique index allows exactly one owner per trip; `trip_members.user_id` cascades on user delete; members list owner first. Access is the API's `member(roles)` middleware (non-member → 404, wrong role → 403), not RLS. Migration `0000` never created PostGIS (its statement sat on a comment line); `0004` now does.
>
> **Invite codes never repeat:** `invite_codes (code text primary key, created_at)` is a ledger of every code ever issued (migration `0005`); `trips.invite_code` references it. A new code is claimed by inserting into the ledger (`on conflict do nothing`, retried), and ledger rows are never deleted, so a code can't be given to another trip even after its trip is deleted. Codes are 10 characters from 32 symbols (≈ 1.1 × 10¹⁵ combinations, `crypto.randomInt`); migration `0007` gave existing trips new 10-character codes. Guessing is also limited: 60 invite requests per 10 minutes per address and 10 wrong codes per hour per account. The owner can replace a code (`POST /api/v1/trips/:tripId/invite-code`); the old one stays retired.
>
> **2026-12-17 (CP13 step 2):** `stops` is live (migration `0008_stops`): `place_id text` (catalog id until place search), `position text collate "C"` (fractional index; byte order so `a0 < aV < b0`), `time text` checked `HH:mm`, `expected_cost_minor bigint ≥ 0`, `visit stop_visit`, `source stop_source`. A composite FK `(day_id, trip_id) → days(id, trip_id)` makes a stop's day belong to the same trip in the database itself (new unique `days(id, trip_id)`). Shortening a trip keeps days that still hold stops. Index `(day_id, position)`.

> **2026-12-17 (CP13 step 4):** `places` is live (migration `0009_places`) as a cache of Google places: `id text` primary key = provider place id, `tomtom:<id>` for TomTom and bare for Google (no separate provider column; demo ids never reach the server), `name`, `city`, `category place_category`, `location geometry(Point,4326)`, `radius int`, `refreshed_at`. Google's terms allow keeping place ids for good but other place data only for 30 days, so rows older than 30 days are refreshed before use. `stops.place_id` stays `text` without a foreign key (demo places). `places_usage(day, kind, count)` counts Google calls per day for the cost cap.

> **2026-12-21 (CP16 step 3):** migration `0024_foreign_key_indexes`: an index on every foreign key that had none, so deleting a member, user or day doesn't scan whole tables: `trips(created_by)`, `expenses(paid_by)`, `expenses(created_by)`, `settlements(from_member)`, `(to_member)`, `(created_by)`, `day_sessions(user_id)`, `(day_id)`, `photos(user_id)`, `place_reports(user_id)`. `stops(day_id, trip_id)` stays covered by `stops_day_position_idx`. Every trip list query already had an index starting with `trip_id`.

> **2026-12-21 (CP15 step 3):** migration `0023_photos`: `photos(id uuid from the phone, trip_id → trips cascade, user_id → users cascade, session_id uuid null, stop_id uuid null, place_id text null, lat, lng, taken_at, width, height, caption, is_public default false, file text null, created_at, updated_at)`, indexes (trip_id, taken_at) and (place_id, taken_at) where is_public. No foreign keys on session / stop / place, so a photo survives its stop being removed. Files live in S3 under `photos/<trip>/<photo>/`.

> **2026-12-21 (CP15 step 2):** migration `0022_day_sessions`: `day_sessions(id uuid from the phone, trip_id → trips cascade, user_id → users cascade, day_id → days cascade, status session_status, started_at, ended_at)`, index (trip_id, user_id); `track_points(session_id → day_sessions cascade, at timestamptz, lat, lng double precision, gap boolean)`, primary key (session_id, at) so a resent batch adds nothing. Not built from the sketch below: the one-active-per-user index (the phone keeps one open day), PostGIS points, accuracy / speed, and the `legs` table (legs are worked out on the phone).

> **2026-12-21 (CP15 step 1):** migration `0021_check_ins`: `check_ins(id uuid from the phone, trip_id → trips cascade, user_id → users cascade, place_id text, stop_id uuid null, session_id uuid null, lat, lng, at timestamptz, points jsonb, created_at)`, indexes (trip_id, at) and (user_id, place_id, at). Points live on the row (`[{ key, points }]`), written only by the API; no `points_ledger` table.

> **2026-12-20 (CP14 step 5):** migration `0019_receipts`: `expenses.receipt_key text null` (private S3 object, removed with the receipt, the expense or the trip). Migration `0020_money_member_keys`: money → `trip_members` keys are `no action`; Postgres still refused a trip delete that cascades through `expense_shares`, so the trip delete service removes settlements and expenses first in the same transaction.

> **2026-12-20 (CP14 step 4):** migration `0018_fx_rates`: `fx_rates(base char(3), quote char(3), rate double precision > 0, as_of timestamptz, fetched_at timestamptz)`, primary key (base, quote); one row per pair, refreshed from the rate source at most every 12 hours. Not per trip and not per day.

> **2026-12-20 (CP14 step 2):** migration `0017_spent_local`: `expenses.spent_at` becomes `timestamp` without a zone; it is the trip's local wall-clock time, as the app has always stored it.

> **2026-12-20 (CP14 step 1, finance):** migration `0016_finance`: enum `split_method`; `expenses(id uuid from the phone, trip_id → trips cascade, title, category expense_category, amount_minor > 0, currency char(3), fx_rate double precision > 0, base_amount_minor ≥ 0, paid_by → trip_members restrict, stop_id uuid null, spent_at, split_method, created_by → users set null, updated_at)`; `expense_shares(id, expense_id → expenses cascade, member_id → trip_members restrict, amount_minor ≥ 0, raw)`, unique (expense, member); `settlements(id, trip_id → trips cascade, from_member, to_member → trip_members restrict, amount_minor > 0, settled_at, created_by)`, from ≠ to. The API checks shares add up to the base amount and that everyone is in the trip. No `fx_rates` table or receipts bucket yet.

> **2026-12-20 (CP13, budgets):** migration `0015_budget_categories`: enum `expense_category`; `budget_categories(id uuid, trip_id → trips cascade, category, limit_minor bigint null, extra_minor bigint default 0)`, unique (trip_id, category), both amounts ≥ 0. Not created per trip up front: a trip has rows only once someone saves a budget. The trip total stays `trips.budget_minor`.

> **2026-12-20 (CP13 step 6, ADR-0014):** migration `0014_osm_seen`: `places.seen_at timestamptz` stamped by the weekly OpenStreetMap import. OpenStreetMap places use ids `osm:n…` / `osm:w…` / `osm:r…`, `status public`, no `created_by`; one dropped from OpenStreetMap is deleted, or hidden if a stop still uses it. Provider copies (`tomtom:…`, Google ids) are no longer public: only their trips see them, and unused ones older than 30 days are deleted daily.

> **2026-12-17 (CP13 step 5):** migration `0010_traveller_places`: `pg_trgm`; `places.status place_status` (`private` / `public` / `hidden`, default `public` for provider places), `places.created_by` → users (`on delete set null`), `places.created_at`; GiST index on `places.location`, trigram GIN index on `lower(name)`. `place_reports(place_id → places cascade, user_id → users cascade, reason report_reason, created_at)`, primary key (place, user). Traveller places use `doka:<uuid>` ids.

> **Deleting a trip is a hard delete** (owner decision 2026-12-17): `trip_members` and `days` go with it (`on delete cascade`), and every later trip table (stops, expenses, photos, check-ins…) must also reference `trips` with `on delete cascade`. Stored photo files in S3 must be removed by the service when those tables arrive. A soft-delete column was tried and dropped again (migrations `0005` add, `0006` drop).
>
> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

> **Update 2026-12-17:** badges and levels were removed (ADR-0012). Ignore the badge and level parts below; points stay.

Migrations live in `supabase/migrations/` and are created with `supabase migration new <name>`. The SQL below is the target for v1; split it across migrations by checkpoint.

## Conventions

- Primary keys: `uuid`, generated **client-side** (`randomUUID`) for offline entities, `default gen_random_uuid()` otherwise.
- Money: `bigint` minor units + `char(3)` currency.
- Geo: `geography(Point, 4326)` and `geography(LineString, 4326)`.
- Every mutable table has `created_at`, `updated_at` (trigger), and RLS enabled.
- snake_case in DB, camelCase in app (mapped in repositories).

## Extensions & helpers

```sql
create extension if not exists postgis;
create extension if not exists pgcrypto;

create type trip_status as enum ('planning','active','completed','archived');
create type member_role as enum ('owner','editor','viewer');
create type split_method as enum ('equal','exact','percent','shares');
create type session_status as enum ('active','paused','ended');
create type check_in_status as enum ('pending','verified','rejected');

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
```

## Identity & planning

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  avatar_url text,
  home_currency char(3) not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table places (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_id text not null,
  name text not null,
  address text,
  category text not null default 'other',
  location geography(Point,4326) not null,
  radius_m int not null default 150,
  created_at timestamptz not null default now(),
  unique (provider, provider_id)
);
create index places_location_gix on places using gist (location);

create table trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  destination_place_id uuid references places,
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  base_currency char(3) not null,
  status trip_status not null default 'planning',
  cover_url text,
  invite_code text not null unique default upper(substr(encode(gen_random_bytes(6),'hex'),1,6)),
  budget_total_minor bigint,
  created_by uuid not null references profiles,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips on delete cascade,
  user_id uuid references profiles,
  guest_name text,
  role member_role not null default 'editor',
  joined_at timestamptz not null default now(),
  check (user_id is not null or guest_name is not null),
  unique (trip_id, user_id)
);

create table days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips on delete cascade,
  date date not null,
  title text,
  unique (trip_id, date)
);

create table stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips on delete cascade,
  day_id uuid not null references days on delete cascade,
  place_id uuid not null references places,
  position text not null,
  planned_time time,
  duration_min int,
  notes text,
  category text not null default 'activities',
  expected_cost_minor bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index stops_day_position on stops (day_id, position);
```

## Finance

```sql
create table budget_categories (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips on delete cascade,
  key text not null,
  label text not null,
  limit_minor bigint,
  planned_extra_minor bigint not null default 0,
  unique (trip_id, key)
);

create table expenses (
  id uuid primary key,
  trip_id uuid not null references trips on delete cascade,
  title text not null,
  category text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency char(3) not null,
  fx_rate numeric(18,8) not null,
  base_amount_minor bigint not null,
  paid_by_member_id uuid not null references trip_members,
  stop_id uuid references stops on delete set null,
  split_method split_method not null,
  spent_at timestamptz not null,
  receipt_path text,
  created_by uuid not null references profiles,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index expenses_trip on expenses (trip_id) where deleted_at is null;

create table expense_shares (
  expense_id uuid not null references expenses on delete cascade,
  member_id uuid not null references trip_members,
  share_minor bigint not null,
  raw_value numeric,
  primary key (expense_id, member_id)
);

create table settlements (
  id uuid primary key,
  trip_id uuid not null references trips on delete cascade,
  from_member_id uuid not null references trip_members,
  to_member_id uuid not null references trip_members,
  amount_minor bigint not null check (amount_minor > 0),
  note text,
  settled_at timestamptz not null default now(),
  created_by uuid not null references profiles,
  check (from_member_id <> to_member_id)
);

create table fx_rates (
  base char(3) not null,
  quote char(3) not null,
  rate numeric(18,8) not null,
  as_of date not null,
  primary key (base, quote, as_of)
);
```

Expenses and shares are written together through `upsert_expense(expense jsonb, shares jsonb)` RPC so the sum invariant is checked in one transaction:

```sql
create or replace function upsert_expense(p_expense jsonb, p_shares jsonb)
returns void language plpgsql security invoker as $$
declare total bigint;
begin
  select coalesce(sum((s->>'share_minor')::bigint),0) into total from jsonb_array_elements(p_shares) s;
  if total <> (p_expense->>'base_amount_minor')::bigint then
    raise exception 'shares_do_not_sum' using errcode = '22023';
  end if;
  insert into expenses select * from jsonb_populate_record(null::expenses, p_expense)
  on conflict (id) do update set
    title = excluded.title, category = excluded.category, amount_minor = excluded.amount_minor,
    currency = excluded.currency, fx_rate = excluded.fx_rate, base_amount_minor = excluded.base_amount_minor,
    paid_by_member_id = excluded.paid_by_member_id, stop_id = excluded.stop_id,
    split_method = excluded.split_method, spent_at = excluded.spent_at,
    receipt_path = excluded.receipt_path, deleted_at = excluded.deleted_at
  where expenses.updated_at <= excluded.updated_at;
  delete from expense_shares where expense_id = (p_expense->>'id')::uuid;
  insert into expense_shares (expense_id, member_id, share_minor, raw_value)
  select (p_expense->>'id')::uuid, (s->>'member_id')::uuid, (s->>'share_minor')::bigint, (s->>'raw_value')::numeric
  from jsonb_array_elements(p_shares) s;
end $$;
```

Balances view:

```sql
create or replace view member_balances with (security_invoker = true) as
with paid as (
  select trip_id, paid_by_member_id as member_id, sum(base_amount_minor) amt
  from expenses where deleted_at is null group by 1,2
), owed as (
  select e.trip_id, s.member_id, sum(s.share_minor) amt
  from expense_shares s join expenses e on e.id = s.expense_id
  where e.deleted_at is null group by 1,2
), sent as (
  select trip_id, from_member_id member_id, sum(amount_minor) amt from settlements group by 1,2
), received as (
  select trip_id, to_member_id member_id, sum(amount_minor) amt from settlements group by 1,2
)
select m.trip_id, m.id member_id,
  coalesce(p.amt,0) - coalesce(o.amt,0) + coalesce(se.amt,0) - coalesce(r.amt,0) as balance_minor
from trip_members m
left join paid p on p.member_id = m.id
left join owed o on o.member_id = m.id
left join sent se on se.member_id = m.id
left join received r on r.member_id = m.id;
```

## Journey

```sql
create table day_sessions (
  id uuid primary key,
  trip_id uuid not null references trips on delete cascade,
  user_id uuid not null references profiles,
  day_id uuid references days,
  status session_status not null default 'active',
  started_at timestamptz not null,
  ended_at timestamptz
);
create unique index one_active_session_per_user on day_sessions (user_id) where status = 'active';

create table track_points (
  id uuid primary key,
  session_id uuid not null references day_sessions on delete cascade,
  recorded_at timestamptz not null,
  location geography(Point,4326) not null,
  accuracy_m real,
  speed_mps real
);
create index track_points_session_time on track_points (session_id, recorded_at);

create table legs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references day_sessions on delete cascade,
  index int not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  start_check_in_id uuid,
  end_check_in_id uuid,
  distance_m real,
  path geography(LineString,4326),
  unique (session_id, index)
);

create table photos (
  id uuid primary key,
  trip_id uuid not null references trips on delete cascade,
  user_id uuid not null references profiles,
  leg_id uuid references legs on delete set null,
  location geography(Point,4326),
  taken_at timestamptz not null,
  storage_path text not null,
  width int, height int,
  caption text,
  created_at timestamptz not null default now()
);
create index photos_trip_time on photos (trip_id, taken_at);
```

`rebuild_legs(p_session_id uuid)` RPC: orders track points, splits at verified check-in timestamps, builds `ST_MakeLine`, simplifies with `ST_SimplifyPreserveTopology(geom::geometry, 0.00005)`, computes `ST_Length(path)`, reassigns photos to legs by `taken_at`. Called after a check-in is verified and on session end.

## Gamification

```sql
create table check_ins (
  id uuid primary key,
  trip_id uuid not null references trips on delete cascade,
  user_id uuid not null references profiles,
  place_id uuid not null references places,
  stop_id uuid references stops on delete set null,
  location geography(Point,4326) not null,
  accuracy_m real not null,
  is_mocked boolean not null default false,
  checked_in_at timestamptz not null,
  status check_in_status not null default 'pending',
  reject_reason text,
  created_at timestamptz not null default now()
);

create table points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  trip_id uuid references trips on delete set null,
  check_in_id uuid references check_ins,
  rule_key text not null,
  points int not null,
  created_at timestamptz not null default now()
);
create index points_user on points_ledger (user_id);
create index points_trip on points_ledger (trip_id);

create table badges (
  key text primary key,
  title text not null,
  description text not null,
  icon text not null
);

create table user_badges (
  user_id uuid not null references profiles,
  badge_key text not null references badges,
  trip_id uuid references trips,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_key)
);
```

`check_in(p jsonb)` RPC, `security definer`:

1. Verify caller is a member and trip status is `active`.
2. Insert `check_ins` row as `pending` (idempotent on id; if row already verified, return it).
3. Reject if `is_mocked`, `accuracy_m > 75`, `ST_Distance(location, place.location) > place.radius_m + least(accuracy_m, 50)`, or same user+place verified within 6 h.
4. On success → `verified`, insert ledger rows per rule (see `features/check-ins-and-points.md`), evaluate badges, call `rebuild_legs` for the active session.
5. Return `{ status, reject_reason, points: [{rule_key, points}], badges: [...] }`.

## Row-level security

```sql
create or replace function is_trip_member(p_trip uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from trip_members where trip_id = p_trip and user_id = auth.uid());
$$;

create or replace function trip_role(p_trip uuid) returns member_role
language sql stable security definer set search_path = public as $$
  select role from trip_members where trip_id = p_trip and user_id = auth.uid();
$$;
```

| Table | select | insert | update | delete |
|-------|--------|--------|--------|--------|
| profiles | self or shares a trip | self | self | — |
| trips | member | any authenticated (creator becomes owner via trigger) | owner/editor | owner |
| trip_members | member | owner (or `join_trip(code)` RPC) | owner | owner, or self (leave) |
| days, stops, budget_categories | member | owner/editor | owner/editor | owner/editor |
| expenses, expense_shares, settlements | member | member (not viewer) | creator or owner | soft delete: creator or owner |
| day_sessions, track_points, photos | member | self | self | self |
| check_ins | member | via RPC only | — | — |
| points_ledger, user_badges | member of trip / self | via RPC only | — | — |
| places, badges, fx_rates | authenticated | service role / RPC | — | — |

Example:

```sql
alter table expenses enable row level security;
create policy expenses_select on expenses for select using (is_trip_member(trip_id));
create policy expenses_insert on expenses for insert with check (trip_role(trip_id) in ('owner','editor'));
create policy expenses_update on expenses for update using (created_by = auth.uid() or trip_role(trip_id) = 'owner');
```

## Storage buckets

| Bucket | Path | Policy |
|--------|------|--------|
| `photos` | `trips/<tripId>/photos/<photoId>.jpg` (+ `_thumb.jpg`) | read/write if `is_trip_member((storage.foldername(name))[2]::uuid)` |
| `receipts` | `trips/<tripId>/receipts/<expenseId>.jpg` | same |
| `avatars` | `<userId>.jpg` | public read, owner write |

## Seed data

`supabase/seed.sql`: 3 demo users, one active group trip "Tokyo 2027" with 5 days, 15 stops, 20 expenses across split methods, a day session with ~300 track points, 6 check-ins, badges catalog.
