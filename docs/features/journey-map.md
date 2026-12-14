# Feature — Journey Map, Routes & Photos

Context: `src/features/journey`. Requirements: FR-JRN-*, US-30..34.

## Concepts

```
Day session  ─────────────────────────────────────────────────────────►
             ┌──── Leg 0 ────┐  ✓ check-in  ┌──── Leg 1 ────┐ ✓ ┌─ Leg 2 ─┐
 start ●~~~~~~~~~~~~~~~~~~~~~~⚑~~~~~~~~~~~~~~~~~~~~~~~~~~~~~⚑~~~~~~~~~~~● end
                📷      📷                   📷                    📷
```

- A **day session** is started explicitly by the user ("Start day"). Only one active per user.
- **Track points** are recorded while the session is active.
- **Legs** are the segments between session start, each verified check-in, and session end.
- **Photos** are pinned by location and assigned to the leg whose time span contains `taken_at`.

## Recording pipeline

```
expo-location watchPositionAsync
  options: accuracy Balanced (High while check-in sheet open), timeInterval 5000, distanceInterval 10
  → filter
      drop if coords.accuracy > 50
      drop if mocked
      drop if implied speed from last kept point > 55 m/s
      drop if distance from last kept point < 10 m and Δt < 30 s
  → sessionStore.livePath.push(point)          (map updates immediately)
  → buffer; flush when 20 points or 60 s → outbox 'track.append'
```

- Expo Go (v1): foreground only. If app backgrounds, show on return: "Route paused while app was closed" and draw a dotted gap.
- Dev build (v1.1): background updates via `expo-task-manager`; same filter and buffer run in the task; buffer persisted to SQLite.
- Pause stops the watcher but keeps the session open.

## Leg building

- Client: `buildLegs(points, checkIns, sessionStart, sessionEnd)` pure function for live display.
- Server: `rebuild_legs(session_id)` is authoritative and stores `legs.path` (simplified) and `distance_m`.
- Simplification for display: Douglas–Peucker with tolerance ≈ 5 m (client: implement in `journey/domain/simplify.ts`; server: `ST_SimplifyPreserveTopology`).
- Distance: haversine sum on raw filtered points.

## Photos

1. Camera button (only while a session is active) or "Add photos" from library (any time in an active/completed trip).
2. `expo-image-picker` with `exif: true`, `quality: 1`, multiple selection for library.
3. Location resolution order:
   - EXIF `GPSLatitude/GPSLongitude` (+ Ref signs);
   - closest track point by time within ±10 min;
   - current location if taken now;
   - else user drops a pin.
4. `taken_at`: EXIF `DateTimeOriginal` (interpreted in device tz) → else now.
5. Compress + thumbnail (MediaService), save locally, optimistic `Photo` with `localUri`, outbox `photo.upload`.
6. Leg assignment: by `taken_at` on the client for display; server reassigns in `rebuild_legs`.

## Map rendering

- `react-native-maps` via `src/ui/map` adapter.
- Per leg: `Polyline` with leg palette colour, width 5, `lineCap round`.
- Live leg: same colour with animated dash at the head.
- Photo markers: 36 px circular thumbnail with white border; cluster when > 30 visible (simple grid clustering in JS).
- Check-in markers: flag icon in accent colour with leg number.
- Day picker changes which session(s) are drawn; camera fits all coordinates with padding for the bottom sheet.

## Leg detail (`leg/[legId]`)

- From → to (place names of start/end check-ins or "Start"/"End"), start–end time, duration, distance, avg speed, photo grid.
- "Add expense to this leg's place" shortcut.

## Replay (`replay`)

- Select day → animated marker moves along simplified path over ~20 s (scaled by duration).
- When marker passes a photo's position/time → photo card pops up for 1.5 s.
- Controls: play/pause, speed 1×/2×/4×, scrubber.
- Implemented with Reanimated shared value `progress` 0→1 driving index into precomputed cumulative-distance array; map camera follows every 250 ms (not every frame).

## Privacy controls

- Session start always explicit; recording banner always visible.
- Trip settings: "Share my route with group" (default on). Off → others see only check-ins and photos, not track.
- Delete a day's track (points + legs; photos keep location).

## Acceptance criteria

- Walking 1 km with app open records a smooth line; distance within ±10 % of reality.
- A check-in during the session splits the route into two coloured legs.
- A library photo with EXIF GPS appears at its true location and in the right leg.
- Airplane mode during a session: route continues to draw; points upload after reconnect; no duplicates.
- Replay of a 3-hour day plays in ~20 s at 1× and shows each photo once.
