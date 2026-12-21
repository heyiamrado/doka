# ADR-0011 — MapLibre with OpenFreeMap tiles instead of react-native-maps

- Status: Accepted (supersedes ADR-0003)
- Date: 2026-12-14

## Context
Our own Android build (ADR-0010) crashed on every map screen: `react-native-maps` uses the Google Maps SDK on Android, which needs an API key tied to a Google Cloud billing account. Expo Go hid this because it ships Google's key. We want maps that cost nothing and need no account or card.

## Decision
- Use `@maplibre/maplibre-react-native` (open source, Android + iOS, config plugin) behind the same adapter in `src/ui/map`, with free vector tiles from **OpenFreeMap** (OpenStreetMap data, no key, no limits): style `liberty` in light mode, `dark` in dark mode (`base.tsx`, `mapStyle`).
- Lines are a GeoJSON source + line layer (`Line`); markers are MapLibre `Marker` views (live React Native views, so no `tracksViewChanges` redraw trick); taps are `Pressable`s inside the markers. Camera: `Camera` ref `fitBounds` / `easeTo`.
- `RouteMap`, `JourneyMap`, `SpotMap` keep their props, so screens did not change. Web keeps the SVG sketches.
- `react-native-maps` and the Google Maps key config are removed.

## Consequences
- Free on both platforms; the OpenStreetMap attribution button stays visible on the map (bottom-left, above the sheet on Explore), as the licence requires.
- Maps no longer work in Expo Go (MapLibre is native code not in Expo Go); the development build is the preview (ADR-0010).
- Map look comes from OpenFreeMap styles rather than Apple/Google; POI icons follow OSM data.
- If OpenFreeMap is ever down, swap the style URL in `base.tsx` (e.g. a self-hosted style) without touching screens.

## Update 2026-12-17: Khmer labels
MapLibre Native can't shape Khmer (and other complex scripts), and OpenFreeMap's styles print every label as Latin + local name, so Cambodian labels came out broken. The app now ships its own copies of the two styles (`assets/map/light.json`, `dark.json`) where every name label is `coalesce(name_en, name:latin, name)`: one clean English/Latin name. Regenerate with `npm run map:styles` (`scripts/map-styles.mjs`) to pick up OpenFreeMap style changes.

2026-12-21 (owner request, “like Grab's map”): the script also recolours the light style with our own clean palette. Same day, after the owner's Grab screenshot: warm near-white land `#F7F6F2`, white side and secondary roads with a soft grey edge, **grey** main roads `#D5D8D3` and highways `#BDC2BC` (no yellow), light blue water `#AADAF5`, green parks `#C8E6C0`, pale warm buildings, hillshade at 15 %, and place labels coloured by type (food orange, health red, stays pink, parks green, shops and transport blue, sights purple, others grey) with white halos. Dark stays OpenFreeMap `dark`. Tiles and fonts still come from OpenFreeMap.
