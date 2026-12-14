# ADR-0003 — react-native-maps for maps

- Status: Superseded by ADR-0011 (MapLibre + OpenFreeMap)
- Date: 2026-12-14

## Context
We need markers, polylines, custom image markers and camera control, and we want to keep developing in Expo Go as long as possible.

## Decision
Use `react-native-maps` (Apple Maps on iOS, Google Maps on Android) behind a thin adapter in `src/ui/map`.

## Consequences
- Works in Expo Go; Android production builds need a Google Maps API key.
- Large numbers of custom markers can be slow → JS clustering and thumbnail markers kept small.
- The adapter allows switching to `expo-maps` or Mapbox (`@rnmapbox/maps`) later if we need offline map tiles or custom styling.

## Alternatives considered
- **expo-maps**: modern native APIs but requires a dev build.
- **Mapbox**: best styling and offline tiles, requires dev build and token; candidate for v2 offline maps.
