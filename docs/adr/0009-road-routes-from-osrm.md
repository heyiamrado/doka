# ADR-0009: Road routes from the public OSRM server in Phase A

## Status
Accepted — 2026-12-14

## Context
The plan map joined stops with straight dashed lines. Users want the line to follow real roads. Phase A has no backend, and device or network services normally wait until CP12 (ADR-0006, ADR-0007).

## Decision
- The plan map asks the public OSRM demo server (`router.project-osrm.org`, driving profile) for one road path through the day's points (start point included), as GeoJSON.
- Code lives in `src/features/routing`: `fetchRoad` / `toRoad` (data, returns `{ path, legs }`; each leg is `{ meters, seconds }` between two points, shown on the Plan list as "8 min · 3.1 km") and `useRoad` (TanStack Query, key `['road', coords]`, never stale, kept 24 h in memory, one retry). Nothing is stored in the local DB.
- `RouteMap` takes an optional `path`: solid 5 px primary line with an 8 px white casing. With no path (offline, error, still loading, one point) it keeps the straight dashed line.
- Turn-by-turn: `fetchDirections` (`steps=true`, from your position to one stop) gives the path, total distance / time and steps; `instruction()` turns each OSRM maneuver into a short English sentence. `useDirections` keys the query on the start rounded to 3 decimals (~100 m), so moving re-routes. Used by the Navigate screen; your position is sent to OSRM only while that screen is open.
- Only stop coordinates are sent (plus your position on the Navigate screen); no user id, trip name or GPS position.

## Consequences
- Works with no key or account, so the demo stays zero-setup.
- The demo server is rate-limited and not meant for production. In CP12 the request moves behind our backend (self-hosted OSRM or a paid provider) without changing `useRoad`'s shape.
- Routes are driving routes; walking legs inside a town may look longer than a footpath.
