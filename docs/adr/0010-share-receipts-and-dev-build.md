# ADR-0010: Share bank receipts into the app, read the amount on device, move to a development build

## Status
Accepted — 2026-12-14

## Context
Travellers pay by bank app (ABA, ACLEDA, Wing…) and send the payment screenshot to the group chat so someone can add it up later. Typing every one into the app again is the friction. We want: share the screenshot from the bank app → DokaTrip → an Add expense form that already has the receipt attached and, when possible, the amount, currency and payee filled in.

A share target and on-device text recognition both need native code that Expo Go does not ship. ADR-0006/0007 kept Phase A in Expo Go and deferred device services to CP12+.

## Decision
- Share target: `expo-share-intent` (config plugin; Android `SEND image/*`, iOS share extension for one image, app group `group.com.tripwithdoka.app`). `ShareIntentProvider` wraps the root layout; `src/app/+native-intent.tsx` sends share links (`dataUrl=`) to `/share`.
- Amount: `expo-text-extractor` (ML Kit on Android, Vision on iOS, on device, no network) returns text blocks; `readReceipt` (`features/money/domain/receipt.ts`, unit-tested) picks the amount next to a currency (USD $, KHR ៛/riel, THB, EUR, JPY, KRW), preferring lines with amount / total / paid / transfer and negative debits, and the payee after "To / Transferred to / Merchant…". It is a guess; the user checks it in the form.
- `/share` screen (`screens/share`): Doka "is reading" loader → if exactly one trip is in progress, opens its Add expense straight away; otherwise shows the receipt, the guess and "Add it to which trip?". Add expense takes `receipt`, `amount` (minor units), `currency`, `title` params as a draft.
- `readText` imports the extractor lazily and returns nothing when the module is missing, so Expo Go and web keep working without the feature.
- From now on the phone preview is a **development build** (`expo-dev-client`): `npm run android:dev` / `npm run ios:dev` (or an EAS development build: `eas build --profile development --platform android`, profiles in `eas.json`), then `npm run start:dev`. Expo Go still opens the app but cannot receive shares or read text.

## Consequences
- Android: `expo-share-intent` 9.0.0 crashed reading some shared images (empty file-info cursor); patched in `patches/` (docs/08). Android shares do not come as a link, so the root layout opens `/share` itself (`useOpenShare`).
- One-time native build per platform; JS changes still hot-reload.
- Android maps in our own build first crashed without a Google Maps key; maps moved to MapLibre + OpenFreeMap (ADR-0011), which need no key.
- iOS needs a signing team for the app and the share extension (app group), set in Xcode or EAS.
- The shared file stays where the OS put it (same as photos picked today); moving receipts into app storage belongs with CP14's file upload.
- Bank layouts vary: the reader is heuristic and tested on common shapes; wrong guesses are edited in the form.

## Update 2026-12-17 — places too

The share target now also accepts text and links (Android `text/*`, iOS `NSExtensionActivationSupportsWebURLWithMaxCount` / `NSExtensionActivationSupportsText`), so a place shared from Google Maps opens **Add a place**. `/share` picks the screen by content: an image goes to the receipt flow, text or a link to the place flow. Changing the filters needs a new native build.
