# Architecture Decision Records

| ADR | Title | Status |
|-----|-------|--------|
| [0001](./0001-supabase-backend.md) | Supabase as backend | Accepted |
| [0002](./0002-offline-outbox.md) | Offline writes through a SQLite outbox | Accepted |
| [0003](./0003-maps-library.md) | react-native-maps for maps | Accepted |
| [0004](./0004-places-provider.md) | Google Places via Edge Function behind an adapter | Accepted |
| [0005](./0005-server-authoritative-points.md) | Server-authoritative check-ins and points | Accepted |
| [0006](./0006-frontend-first-local-repositories.md) | Build the mobile app first on local repositories | Accepted |
| [0007](./0007-ui-first-phase-a.md) | UI/UX first in Phase A; domain engines and device services move to Phase B | Accepted |

## Template

```md
# ADR-NNNN — Title

- Status: Proposed | Accepted | Superseded by ADR-XXXX
- Date: YYYY-MM-DD

## Context
## Decision
## Consequences
## Alternatives considered
```
- [ADR-0008 — Foreground GPS in Phase A](./0008-foreground-gps-in-phase-a.md)
- [ADR-0009 — Road routes from the public OSRM server in Phase A](./0009-road-routes-from-osrm.md)
- [ADR-0010 — Share bank receipts, read the amount on device, development build](./0010-share-receipts-and-dev-build.md)
- [ADR-0011 — MapLibre with OpenFreeMap tiles instead of react-native-maps](./0011-maplibre-openfreemap.md)
- [ADR-0012 — Drop badges and levels, keep points](./0012-drop-badges-and-levels.md)
- [ADR-0013 — Express API instead of Supabase](./0013-express-backend.md) (supersedes ADR-0001)
- [ADR-0014 — Our own place data, built on OpenStreetMap](./0014-own-places-from-openstreetmap.md)
- [ADR-0015 — Alerts with local notifications and OS geofencing](./0015-alerts-with-local-notifications-and-geofencing.md)
