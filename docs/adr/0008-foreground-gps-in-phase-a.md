# ADR-0008 — Foreground GPS in Phase A

- Status: Accepted (amends [ADR-0007](./0007-ui-first-phase-a.md))
- Date: 2026-12-14

## Context
Testing on a phone in Phnom Penh, Explore showed Kampot places and distances from a pretend position. The product owner asked for the real location now, and for Featured to follow the city you are in.

## Decision
- `expo-location` moves from CP15 to Phase A for **foreground** location only: `requestForegroundPermissionsAsync` and `watchPositionAsync` (high accuracy, every 5 m or 3 s) while the app is open.
- `useGpsWatch` (root layout) writes the latest fix to an in-memory store (`useGps`, never persisted or synced).
- `usePosition` order: Dev teleport → simulated walk (open day) → real GPS. The teleport stays as a test override.
- The permission is asked from Explore ("Use my location") and the Journey location screen; `location-access` mirrors the real answer and is re-read whenever the app becomes active (so turning location on in Settings works straight away); `denied` only when the system will not show the prompt again.
- Featured and Nearby use the city of the closest known place within 30 km (`areaCity`), else the trip destination.

## Still in CP15 / CP17
Recording the walked route from GPS (track filtering, legs), background location, and the server check-in guard.

## Consequences
- Explore and the place detail show real distances in Expo Go.
- The simulated walk still drives Journey recording until CP15.
