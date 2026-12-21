# ADR-0015 — Alerts with local notifications and OS geofencing

- Status: Accepted (owner asked for budget alerts and nearby stop alerts, 2026-12-21)
- Date: 2026-12-21

## Context
- The owner wants notifications for important things: budget alerts and being close to a planned stop.
- Budget alerts only existed as in-app toasts. Live position (`useGpsWatch`) runs only while the app is in front; background route recording is CP17.
- There is no push service yet: no Firebase project for Android push, and the API sends no notifications.

## Decision
- `expo-notifications` for **local** notifications only, on one Android channel "Alerts" (high importance). Tapping an alert opens the trip's Budget or Journey tab (`data.url`).
- **Budget alerts**: the same 80 % / 100 % rule as before, still watched for the open trip. In front: the Doka toast; otherwise a notification when Profile → Alerts → Budget alerts is on (default on). Notification permission is asked when a budget is saved or the switch is turned on.
- **Nearby stop alerts** use the operating system's **geofencing** (`Location.startGeofencingAsync` + `expo-task-manager`), not a background GPS stream: the phone watches circles around today's stops that are not yet arrived or skipped (radius = the place's radius, at least 100 m, at most 20 circles) and wakes the app when you enter one, even when it is closed. One alert per stop per day ("You’re near <place>" → Journey). Opt-in from Profile → Alerts, after an explanation, because it needs "Allow all the time" location. Signing out, turning the switch off, or a day with no open stops removes every circle.
- Background location (`isAndroidBackgroundLocationEnabled`, "always" permission text) is therefore added now, earlier than CP17; CP17 still owns background **route recording**.

## Consequences
- Works without a server change and with very little battery.
- Budget alerts for a friend's expense while the app is fully closed still need server push (Firebase + Expo push tokens + a send on the API); not built.
- Store review: Google Play asks for a declaration of background location use; this feature is the reason to give.
- Needs a new development build (`npm run android:dev`).
