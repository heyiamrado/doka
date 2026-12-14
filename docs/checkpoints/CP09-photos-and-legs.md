# CP09 — Photos on the Map & Leg Detail (UI + device)

**Goal:** capture or import photos, pin them by location and time, show them per leg. Files stay on the device.

## Read first
- [features/journey-map.md](../features/journey-map.md) → photos, map rendering, leg detail
- [03 System architecture → Media architecture](../03-system-architecture.md)

## Tasks
1. `npx expo install expo-image-picker expo-image-manipulator expo-file-system`.
2. `MediaService`: capture, pick multiple, read EXIF GPS + DateTimeOriginal, compress, thumbnail, save to app documents.
3. Domain + tests: `resolvePhotoLocation`, `assignPhotoToLeg`.
4. Local photo repository.
5. Journey map: photo markers (thumbnail circles), simple clustering, photo grid in sheet, camera button while recording.
6. Leg detail sheet; photo viewer with caption edit and delete; manual pin when no location.

## Acceptance criteria
- [ ] Library photo with EXIF GPS appears at the right place and leg.
- [ ] Deleting a photo removes the file and the marker.

## Out of scope
Upload to cloud (CP15).
