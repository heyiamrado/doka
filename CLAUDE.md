# TripWithDoka — agent instructions

This project is built checkpoint by checkpoint from the docs in `docs/`.

Before writing any code:
1. Read `docs/PROGRESS.md` to find the current checkpoint.
2. Read that checkpoint file in `docs/checkpoints/` and every doc it lists under "Read first".
3. Follow `docs/08-project-structure-and-conventions.md`.

Rules:
- Frontend first, UI/UX only in Phase A (docs/adr/0006, 0007): CP00–CP11 build screens and flows on demo data through hooks → local repositories. No backend, domain engines or device services before CP12.
- Routes live in `src/app/` (routes only). Follow `AGENTS.md` for Expo specifics (`npx expo install`, versioned SDK 58 docs).
- Build only the current checkpoint's tasks; do not start the next one.
- No comments or TODOs in code. Keep code clean and solid: SOLID, KISS, YAGNI.
- Use existing libraries or platform APIs before writing your own; build only what the current checkpoint needs.
- Names are short and obvious: whole words, named by what the thing is (`trip`, `useTrips`, `saveExpense`, `isActive`).
- Mascot: use the animated `<Doka pose />` from `@/ui` (see `docs/07-ui-ux-design-system.md`); `assets/mascot/` is source artwork for icons only.
- Money is integer minor units via `src/domain/money.ts`; never floats.
- Screens never call Supabase directly: screen → hook → repository.
- If implementation must differ from the docs, update the doc (or add an ADR in `docs/adr/`) in the same change.
- Every change, however small (a field, a label, a fix), is written into the docs in the same change. Any change to stored data updates `docs/11-frontend-data-model.md` and its change log.
- When done: verify acceptance criteria, run `npm run typecheck && npm run lint && npm test`, update `docs/PROGRESS.md`.

Stack: Expo SDK 58, Expo Router, TypeScript strict, TanStack Query, Zustand, expo-sqlite, Supabase (Postgres + PostGIS), MapLibre + OpenFreeMap tiles (ADR-0011), expo-location. Preview on phone with a development build (`npm run android:dev` / `ios:dev` once, then `npm run start:dev`) since ADR-0010; Expo Go still runs the app without share-to-app and text reading.
