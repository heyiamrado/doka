# Progress

Current checkpoint: **CP11** (CP00–CP10 waiting for an on-device check)

Tick a checkpoint only when every acceptance criterion in its file passes and the Definition of Done (doc 09) holds. Add a short note (date, anything surprising, follow-ups).

Order is **frontend first**, and Phase A is **UI/UX only** on demo data. See [ADR-0006](./adr/0006-frontend-first-local-repositories.md) and [ADR-0007](./adr/0007-ui-first-phase-a.md).

| CP | Title | Phase | Status | Notes |
|----|-------|:-----:|:------:|-------|
| 00 | [Project setup & tooling](./checkpoints/CP00-project-setup.md) | A | 🟨 | Done except opening in Expo Go on the phone |
| 01 | [Design system & app shell](./checkpoints/CP01-design-system-and-shell.md) | A | 🟨 | Built; needs a look on the phone (light + dark) |
| 02 | [Local data layer & mock auth](./checkpoints/CP02-local-data-and-mock-auth.md) | A | 🟨 | Built and unit-tested; needs the sign-in / restart / reset check on the phone |
| 03 | [Trips & members (UI)](./checkpoints/CP03-trips-and-members.md) | A | 🟨 | Built; web-previewed light/dark, viewer mode, long flows; needs the phone check |
| 04 | [Itinerary & places (UI)](./checkpoints/CP04-itinerary-and-places.md) | A | 🟨 | Built; web-previewed (drag, add, remove + undo, dark, viewer); map + Expo Go need the phone check |
| 05 | [Money UI](./checkpoints/CP05-money-ui.md) | A | 🟨 | Built; web-previewed in the gallery (light / dark); keypad + VoiceOver / TalkBack need the phone check |
| 06 | [Expenses & split (UI)](./checkpoints/CP06-expenses-and-split.md) | A | 🟨 | Built; web-previewed (add in 2 taps, edit in USD, delete + undo, settle, empty, dark); camera + phone check pending |
| 07 | [Budget (UI)](./checkpoints/CP07-budget-dashboard.md) | A | 🟨 | Built; web-previewed (ring, categories, by day, category list, edit, alert toast, planned-only trip, dark); phone check pending |
| 08 | [Journey map (UI)](./checkpoints/CP08-journey-map.md) | A | 🟨 | Built; web-previewed (start, permission, live walk, pause gap, reload resume, end, seeded day, dark); phone check pending |
| 09 | [Photos & legs (UI)](./checkpoints/CP09-photos-and-legs.md) | A | 🟨 | Built; web-previewed (add to past day, grid, leg detail + spend, viewer + caption, Plan moments); phone check pending (pinch, camera, map markers) |
| 10 | [Check-ins & points (UI)](./checkpoints/CP10-check-ins-and-points.md) | A | 🟨 | Built; web-previewed (Explore no position / teleport, reasons, success, duplicate, journey check-in, dark + Reduce Motion); phone check pending |
| 11 | [Badges, leaderboard, summary & replay (UI)](./checkpoints/CP11-badges-leaderboard-summary-replay.md) | A | ⬜ | |
| 12 | [Supabase & real auth](./checkpoints/CP12-backend-and-auth.md) | B | ⬜ | |
| 13 | [Planning sync](./checkpoints/CP13-planning-sync.md) | B | ⬜ | |
| 14 | [Offline outbox & finance sync](./checkpoints/CP14-offline-outbox-and-finance-sync.md) | B | ⬜ | |
| 15 | [Journey & gamification sync](./checkpoints/CP15-journey-and-gamification-sync.md) | B | ⬜ | |
| 16 | [Hardening](./checkpoints/CP16-hardening.md) | C | ⬜ | |
| 17 | [Dev build, background location & release](./checkpoints/CP17-dev-build-background-and-release.md) | C | ⬜ | |

Legend: ⬜ not started · 🟨 in progress · ✅ done

## Log

- 2026-12-14 — Demo: active trip is now Kampot, Cambodia (USD, riel expenses, 20 Kampot places, day 1 walk in town), local DB v9. Trips: active card is animated glass (gradient, drifting orbs, sheen, light sweep; static with Reduce Motion); swipe left / right between Upcoming, Active and Past.
- 2026-12-14 — CP10: check-in sheet (today's plan + nearby, one-line reasons), success moment (haptic, Doka cheer, `PointsBurst`, breakdown, trip total), Explore tab (map + quick check-in), Dev teleport, check-ins split live routes and mark stops arrived. Tested guard, points rules, check-in repository. DB v8. 88 unit tests.
- 2026-12-14 — CP09: `photos` table (v7) shared by journey and Plan moments; photo markers with clustering, grid and camera button in the journey sheet, leg detail (moving time, avg speed, photos, spend), full-screen viewer with `react-native-zoom-toolkit` (swipe, pinch, pull to close, caption, delete + Undo). Tested `legFor`, `clusterPhotos`, photo repository. 78 unit tests.
- 2026-12-14 — CP08: Journey tab (map + gorhom sheet, day strip, Start / Pause / Resume / End day, recording banner, stats, legs list), simulated walk with dotted pause gaps and reload resume, seeded finished Tokyo day with check-in flags, location rationale and denied screens. Tested session machine, `splitLegs`, journey repository, units. DB v6; new doc 11 Frontend data model.
- 2026-12-14 — KHR always shows `៛` (Android Intl printed `KHR`).
- 2026-12-14 — Fixes from phone check: toast crash ("Expected static flag was missing": the toast library called our renderer as a function) and the Plan day strip clipped on Android (strip could shrink).
- 2026-12-14 — Plan: stops ask "Made it?" (Arrived / Skipped), arrived stops share moment photos, drawn SVG place icons, spend shown as a bar + "¥12,600 / ¥4,000".
- 2026-12-14 — CP07: Budget tab (animated ring, state words + icons, categories with variance pills, by-day ghost bars, empty state), category expense list, edit budget modal (total, limits, planned extras, unallocated), stop pills on the Plan tab, optional stop link on expenses, Doka budget alerts once per threshold. Tested `computeBudget`; DB v4. 63 unit tests.
- 2026-12-14 — CP06: Split tab (summary, balances, feed by day, + Expense), add / edit expense modal (auto keypad, currency, category, paid by, Equal / Exact / % / Shares with live line, date, receipt via `expo-image-picker`), expense detail with delete + Undo, settle-up sheet with Mark paid and Doka cheer. Money repository with demo FX, tested split / balance / transfer helpers. Fixed section tabs losing `tripId`. Currency order USD → KHR. 58 unit tests.
- 2026-12-14 — CP05: `MoneyText` (compact / signed), `MoneyInput` with keypad sheet and `CurrencySheet` (search, recent), `CategoryChips` + six chunky `CategoryIcon`s, money section in the dev gallery. `src/domain/amount-entry.ts` keypad logic; `formatMoney` pins digits, KHR = 0 digits. Money types in `src/features/money`; Tokyo seed gains expenses, shares, a settlement and budget rows (DB v3). Shared `kvStorage`; persisted recent currencies. Category keys aligned to food / transport / stay / tickets / shopping / other. 45 unit tests.
- 2026-12-14 — CP04: Plan tab (day strip, timeline with numbered rail, drag to reorder, list / map toggle, Doka empty day), Add stop modal (city search, category chips, stop form), Stop sheet (edit, move day, remove with Undo toast). `RouteMap` adapter (`react-native-maps`, SVG on web), `toast` / `Toaster`, `DateField` time mode. Itinerary repository: places, add / update / move / remove / restore / reorder with `fractional-indexing`; 60 demo places in Tokyo, Paris, Bali (+ Paris stops); local DB schema v2 reseeds. Dropped `sonner-native` (startup crash with the worklets plugin). 34 unit tests.
- 2026-12-14 — CP03: Trips home (segments, active hero card, compact cards, FAB, skeleton / empty / error), 5-step New trip modal, trip header in the sections bar, trip settings (info, status, invite with copy/share, members & roles, add guest, delete), `/join` + `/join/<code>`, dev "Preview as viewer". Trip repository gained create / update / status / remove / join / guests / roles; seed adds a joinable Seoul trip (code SEOUL1). New `Pill`, `DateField`, `src/domain/money.ts` (format / parse minor units), `src/lib/dates.ts` (date-fns). Fixes: `ListRow` no longer wraps content in a disabled Pressable (child controls were disabled), Doka gradient ids are unique, segment labels shrink to fit. Tab bar animation simplified to one consistent 250 ms fade + grow (user request). 25 unit tests.
- 2026-12-14 — Preparing screen after sign in / register (prefetch profile + trips, min 1.6 s); backpack is a `hasPack` prop: on for sign in, off for register.
- 2026-12-14 — Auth switch: Doka runs across with a backpack (`run` pose, stepping feet, `facing`); back button falls back to `/welcome`; `Stack.Protected` redirects to `/welcome` and `/`.
- 2026-12-14 — Sign in / register designed: one screen with in-place mode switch, Doka on the sheet edge with a pose pop and a new `shy` pose for password focus; `TextField` gains icon, password toggle and hint. Type scale is now per platform (Apple HIG on iOS, Material 3 on Android) after the user found text too big. `metro.config.js` adds `wasm` assets so the web build works with `expo-sqlite`.
- 2026-12-14 — Phase A re-scoped to UI/UX only (ADR-0007): CP03–CP11 rewritten around screens and flows on demo data; domain engines, GPS, media processing and rules moved to CP13–CP16. CP05 is now Money UI, CP08 Journey map.
- 2026-12-14 — CP02: zustand store in `src/lib/local-db` persisted to `expo-sqlite/kv-store`, seed with relative dates (Tokyo is always active: yesterday + 4 days, 12 real stops; Paris in 60 days; Bali 90 days ago). Repositories: auth, profiles, trips, itinerary, picked in `src/lib/repositories.ts`. `AppError` codes. TanStack Query provider, `authKeys` and `tripKeys`. Mock auth with the session in `expo-secure-store`, auth gate via `Stack.Protected`, splash held until the session loads. Sign-in and sign-up forms use react-hook-form + zod with a new `TextField`. Profile tab has home currency, links, reset and sign out. Tables for finance, journey and points are added in their own checkpoints (YAGNI). 15 unit tests.
- 2026-12-14 — Docs drafted (planning → design → system design → build plan).
- 2026-12-14 — Plan reordered to frontend first (ADR-0006).
- 2026-12-14 — Mascot Doka (baby dragon, replaced first draft Pino) + blue palette added (doc 07, `assets/mascot/`, app icon/splash); clean-code and naming rules added (doc 08, CLAUDE.md).
- 2026-12-14 — CP01 follow-up: Doka is now animated (`src/ui/doka`, react-native-svg layers + Reanimated: breathe, blink, tail sway, wing flaps, pose moves; respects Reduce Motion). Native tab bar replaced by a floating pill `TabBar` with custom chunky icons (user choice). Layer composition verified per pose via web render.
- 2026-12-14 — CP01: theme tokens + `useTheme`, 14 primitives in `src/ui` (import from `@/ui`), designed welcome screen, every route from doc 07 as a placeholder with links, NativeTabs (Trips/Explore/Profile), trip sections as top JS tabs with a SegmentedControl bar, native form sheets, dev gallery. Typecheck, lint, typed routes, web static render of all routes, iOS/Android bundles pass. Dropped `Sheet` (native formSheet) and deferred `MoneyText`/`MoneyInput` to CP05.
- 2026-12-14 — App renamed to TripWithDoka (name, slug, scheme `tripwithdoka://`, bundle id `com.tripwithdoka.app`).
- 2026-12-14 — CP00: Expo SDK 58 scaffold, routes in `src/app/`, `app.config.ts`, folder skeleton, Jest + ESLint + Prettier, `env.ts` (zod), `newId()` via `expo-crypto` `randomUUID`. typecheck / lint / tests / expo-doctor (20/20) / iOS + Android bundle export all pass. TS 6 needs `types: ["jest","node"]` in tsconfig.
