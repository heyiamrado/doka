# TripWithDoka

Expo (SDK 58) app for planning trips, tracking expected vs actual spend, splitting group expenses, recording the journey on a map with photos, and earning points for check-ins.

Everything about the product, design and build plan lives in [`docs/`](./docs/README.md). Current progress: [`docs/PROGRESS.md`](./docs/PROGRESS.md).

## Run on your phone

```bash
npm install
npm run start:tunnel
```

Scan the QR code with Expo Go.

## Backend

The API lives in [`server/`](server/README.md) (Express, ADR-0013): `cd server && npm run db:up && npm run db:migrate && npm run dev`, then `adb reverse tcp:4000 tcp:4000` for the phone.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```
