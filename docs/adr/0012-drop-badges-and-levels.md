# ADR-0012: Drop badges and levels, keep points

Date: 2026-12-17
Status: Accepted. Changes CP11 and the badge parts of `docs/features/check-ins-and-points.md`, `docs/05-database-schema.md` and CP15.

## Context
Profile was mostly a level card and a grid of eight badges. The owner asked to remove badges and levels ("we don't need that") and keep points, which people do check, visible on Profile. Badges also brought an auto-opening celebration sheet, a `badges` table and award rules that Phase B would have to move to the server.

## Decision
- Remove badges everywhere: badge sheet route, Profile grid, "Badges on this trip" on Points and Summary, the celebration after a check-in, `Medal`, the `badges` table, badge award rules and their tests.
- Remove levels (`levelProgress`).
- Keep points: per check-in breakdown, trip leaderboard, lifetime points on Profile ("Your points", check-ins, trips).
- Local DB v14 reseeds without badges.

## Consequences
- Phase B (CP15) syncs check-ins and points only; no `badges` table or badge rules on the server.
- Fewer screens and queries; check-in success no longer navigates to a sheet.
