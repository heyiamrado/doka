# ADR-0005 — Server-authoritative check-ins and points

- Status: Accepted
- Date: 2026-12-14

## Context
Points and leaderboards invite cheating. Check-ins can be created offline. Users expect instant feedback.

## Decision
- The client runs the same guard and points rules for an **optimistic preview** only.
- The `check_in` Postgres function (security definer) re-validates (distance with PostGIS, accuracy, mock flag, duplicates, timestamp, track corroboration) and is the only writer of `points_ledger` and `user_badges`.
- Rules are duplicated in TS and SQL, kept in sync by a shared JSON fixture tested in Jest and pgTAP.

## Consequences
- Offline check-ins show "pending" points that can be revoked.
- Two implementations of the rules to maintain; the fixture makes drift visible in CI.
- Points ledger is append-only, making audits and corrections simple.

## Alternatives considered
- **Client-only scoring**: trivial to cheat.
- **Server-only, no preview**: worse UX offline and on slow networks.
- **Device attestation (Play Integrity / App Attest)**: overkill for friend-group gamification in v1.
