# 00 — Vision & Scope

## Problem

Planning a trip is spread across notes apps, spreadsheets, chat groups, maps and camera rolls. During the trip nobody knows how much has really been spent versus the plan, who owes whom, or where the photos were taken. After the trip, the story of the journey is lost in a flat gallery.

## Vision

One app that follows a trip through its whole life:

```
PLAN  ──────────────►  TRAVEL  ──────────────►  REMEMBER
itinerary, places,     live map, route,         journey replay,
expected budget,       check-ins + points,      final spend report,
invite group           actual spend, split      settle up, badges
```

## Target users

| Persona | Needs |
|---------|-------|
| **Organizer** (plans for a group) | Build itinerary, set budget, invite friends, see who owes what |
| **Companion** (joins a group trip) | See the plan, log what they paid, check in, add photos |
| **Solo traveler** | Personal plan, budget tracking, journey diary, points for exploring |

## Core value pillars

1. **Plan** — days, places, and an expected cost for each item.
2. **Spend** — log actual expenses fast (≤ 3 taps), compare to plan in real time.
3. **Split** — fair group splitting with minimal settle-up transfers.
4. **Capture** — the route you actually travelled, drawn on a map, with photos pinned to each leg.
5. **Play** — check in at places to earn points, streaks, and badges.

## v1 scope (MVP)

In scope:

- Email/password auth (+ magic link optional), profile with display name and avatar.
- Create/edit/archive trips; trip has dates, destination, base currency, cover photo.
- Itinerary: days → ordered stops (places) with time, notes, expected cost.
- Place search (Google Places or Mapbox geocoding — see ADR-0004) and pin on map.
- Budget per trip and per category; expected vs actual with variance.
- Expenses: amount, currency, category, payer, split method, receipt photo.
- Group: invite by link/code, roles (owner, editor, viewer).
- Split methods: equal, exact amounts, percentages, shares. Balances and settle-up suggestions. Mark settlement as paid.
- Journey tracking while the app is open (foreground) during an active trip; route drawn as polyline; legs between check-ins.
- Photos captured in-app or picked from library, pinned to a location and leg.
- Check-in at a planned or nearby place, validated by GPS distance; points, streaks, basic badges; trip leaderboard for groups.
- Offline-first for expenses, check-ins, and photos (queued and synced later).

Out of scope for v1 (backlog):

- Background location tracking when app is closed (needs a development build; planned for v1.1).
- Booking flights/hotels, payments between users (we only *record* settlements).
- Public social feed, following other users.
- Global leaderboards, rewards redemption.
- AI itinerary generation.
- Web app.

## Success metrics

| Metric | Target |
|--------|--------|
| Time to log an expense | < 10 s median |
| Trips with ≥ 1 check-in | > 60 % of active trips |
| Crash-free sessions | > 99.5 % |
| Sync failures surfaced to user | 0 silent data loss |

## Constraints

- Developed on WSL, previewed on phone via **Expo Go** for as long as possible. Features that need native code not in Expo Go (background location) are deferred to a development build checkpoint.
- Expo SDK 58, Expo Router, TypeScript, same toolchain as `crm-plus-mobile`.
- Small team / solo developer → prefer managed services (Supabase) over custom backend.
- Build order is frontend first: the whole mobile app runs on local demo data before the backend is added (ADR-0006).
