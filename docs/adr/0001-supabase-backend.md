# ADR-0001 — Supabase as backend

- Status: Superseded by [ADR-0013](./0013-express-backend.md) (2026-12-17)
- Date: 2026-12-14

## Context
We need auth, a relational store for money (exact sums, joins for balances), geo queries (distance for check-ins, route lines), file storage for photos, realtime for group trips, and server-side logic that clients cannot tamper with. Solo/small team, so minimal ops.

## Decision
Use Supabase: Postgres + PostGIS, Auth, Storage, Realtime, Edge Functions. Business rules that need trust (check-in verification, points, expense sum invariant) live in Postgres functions; external API calls (places, FX) live in Edge Functions.

## Consequences
- RLS must be written and tested for every table (pgTAP).
- SQL skills required; migrations are the schema source of truth.
- Local dev needs Docker (Docker Desktop with WSL integration).
- Vendor coupling limited to repositories in `features/*/data` and `src/lib/supabase`.

## Alternatives considered
- **Firebase/Firestore**: great offline SDK, but weak for relational money queries and geo distance; security rules harder for group finance.
- **Custom Node API + Postgres**: full control, much more to build and operate.
- **Convex**: nice reactivity, but no PostGIS and less mature geo support.
