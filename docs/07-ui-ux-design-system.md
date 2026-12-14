# 07 — UI/UX & Design System

## Design principles

1. **One-thumb travel** — primary actions (add expense, check in, camera) reachable at the bottom.
2. **Glanceable money** — every money number shows expected vs actual with a progress bar and colour state.
3. **The map is the memory** — the journey tab is a full-bleed map, everything else floats over it in sheets.
4. **Reward without noise** — check-in success is one satisfying moment (haptic + animated points), not confetti everywhere.
5. **Native feel** — native stacks/tabs, system sheets, platform fonts; no web-looking UI.

## Navigation map (Expo Router, routes in `src/app/`)

```
src/app/
├─ _layout.tsx                      Root: providers, auth gate, splash
├─ (auth)/
│  ├─ welcome.tsx
│  ├─ sign-in.tsx
│  └─ sign-up.tsx
├─ (app)/
│  ├─ _layout.tsx                   Stack
│  ├─ (tabs)/
│  │  ├─ _layout.tsx                Tabs: Trips · Explore · Profile
│  │  ├─ index.tsx                  My trips (upcoming / active / past)
│  │  ├─ explore.tsx                Nearby places + quick check-in (active trip)
│  │  └─ profile.tsx                Profile, lifetime points, badges, settings
│  ├─ trip/new.tsx                  Create trip wizard (modal)
│  ├─ trip/[tripId]/
│  │  ├─ _layout.tsx                Top tabs/segmented: Plan · Budget · Split · Journey · Points
│  │  ├─ plan.tsx                   Days + stops list, map toggle
│  │  ├─ budget.tsx                 Expected vs actual dashboard
│  │  ├─ split.tsx                  Balances, settle up, expense list
│  │  ├─ journey.tsx                Full map, day picker, legs, photos, record controls
│  │  ├─ points.tsx                 Leaderboard, my check-ins, badges in this trip
│  │  ├─ settings.tsx               Trip info, members, invite, status, delete
│  │  ├─ stop/[stopId].tsx          Stop detail (sheet)
│  │  ├─ stop/new.tsx               Place search → add stop (modal)
│  │  ├─ expense/new.tsx            Add expense (form sheet)
│  │  ├─ expense/[expenseId].tsx    Expense detail / edit
│  │  ├─ settle.tsx                 Settle-up suggestions (sheet)
│  │  ├─ leg/[legId].tsx            Leg detail: stats + photos (sheet)
│  │  ├─ photo/[photoId].tsx        Photo viewer
│  │  ├─ check-in.tsx               Check-in flow (sheet)
│  │  └─ replay.tsx                 Journey replay (full screen)
│  └─ sync-issues.tsx               Failed outbox items (sheet)
└─ join/[code].tsx                  Deep link: join trip
```

## Key screens (wireframe notes)

### My trips
- Large title, segmented: Upcoming / Active / Past.
- Active trip pinned as a hero card: cover photo, "Day 3 of 7", today's spend vs plan, big buttons **Check in** / **+ Expense**.
- FAB "New trip".

### Trip → Plan
- Horizontal day chips (sticky), list of stops per day with time, place name, category icon, expected cost.
- Long-press + drag to reorder (Reanimated + Gesture Handler).
- Toggle list/map; map shows numbered pins and a straight-line preview between stops.
- Footer: "Day total expected: $120".

### Trip → Budget
- Header ring: total actual / total budget, % used, colour state (ok < 80 % ≤ warning < 100 % ≤ over).
- Category rows: icon, label, `actual / expected`, progress bar, variance chip (+$12 / −$5).
- Per-day bar chart (expected ghost bar behind actual bar).
- Tap a category → filtered expense list.

### Trip → Split
- "You are owed $42.10" / "You owe $18.00" summary card.
- Member balance list (avatar, name, signed amount).
- "Settle up" → suggested transfers with "Mark paid".
- Expense feed grouped by day, sync state badge on pending items.

### Add expense (form sheet)
- Big amount keypad first (auto-focus), currency pill (defaults to last used / local currency from location).
- Title, category chips, paid by (default me), split with (member chips, default all), split method segmented control → dynamic editor.
- Optional: link to stop, receipt photo.
- Live preview "Each pays $12.50", validation message if not summing.

### Trip → Journey
- Full-screen map. Bottom sheet with snap points (peek / half / full):
  - Peek: day picker + record button (Start day / Pause / End day) + stats (distance, time, legs).
  - Half: legs list (colour swatch, from → to, distance, photo count).
  - Full: photo grid for the day.
- Polyline per leg in alternating palette colours; photo markers as round thumbnails; check-in markers as flags.
- Floating camera button while recording.

### Check-in sheet
- Nearest planned stop first, then nearby places (sorted by distance).
- Each row shows distance and whether in range. Disabled "Too far (320 m)" state.
- Success: haptic, flag animation, "+45 pts" counter roll with breakdown (Base 20 · First visit 15 · Planned stop 10).

### Points
- Leaderboard (rank, avatar, points, check-ins), my badges row, my check-in timeline.

## Design tokens

Located in `src/ui/theme/tokens.ts`.

### Colour

Blue, minimalist, playful. One strong blue for actions, soft blue surfaces, and sunny yellow only for reward moments (points, badges, flags). Contrast checked: `primary` on white 5.4:1, `text` on `bg` 15.9:1.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `primary` | `#2A5CF2` | `#6E9BFF` | Primary actions, active tab, Doka's body |
| `primarySoft` | `#EAF1FF` | `#16224A` | Chips, selected rows, splash and icon background |
| `sky` | `#A9C4FF` | `#3A57A8` | Route trail, Doka's wings and spikes |
| `sun` | `#FFC83D` | `#FFD466` | Points, badges, check-in flag, Doka's horns and tail pin (never for text on white) |
| `cheek` | `#FFA6C9` | `#FFA6C9` | Mascot only |
| `success` | `#15803D` | `#4ADE80` | Under budget, verified |
| `warning` | `#B45309` | `#FBBF24` | 80 %+ budget |
| `danger` | `#DC2626` | `#F87171` | Over budget, rejected |
| `bg` | `#F5F8FF` | `#0B1020` | Screen background |
| `surface` | `#FFFFFF` | `#141A2E` | Cards, sheets |
| `text` | `#0F1B3D` | `#F1F5FF` | Primary text, mascot eyes |
| `textMuted` | `#5B6B8C` | `#9AA8C7` | Secondary text |
| `border` | `#E3EAF7` | `#232B45` | Hairlines |

Leg palette (cycled): `#2A5CF2 #FFB020 #FF6FA8 #1FC8A0 #8B5CF6 #FF7A45`.

### Shape

Soft and round, Zenly-like: generous radii, pill buttons, chunky bottom sheets, no hard corners or heavy borders.

### Spacing, radius, type, motion

| Group | Tokens |
|-------|--------|
| Space | `xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · 3xl 48` |
| Radius | `sm 10 · md 16 · lg 24 · xl 32 · pill 999` |
| Type | `display 34/41 heavy · title 22/28 bold · headline 17/22 semibold · body 17/22 · callout 15/20 · caption 13/18 · money uses tabular-nums` |
| Elevation | `card: shadow 0 1 3 / 6 %` · `sheet: 0 -4 24 / 10 %` |
| Motion | `fast 150 ms · base 250 ms · slow 400 ms`, springs `{ damping 18, stiffness 180 }` |

## Mascot — Doka

Doka is a chubby baby dragon and your travel buddy. Wings say adventure, the tail ends in a yellow map pin (every place you plan, check in at and pass through), and the yellow horns tie it to rewards. Big sparkly eyes, pink cheeks and one tiny fang keep it cute rather than scary. Source SVGs live in `assets/mascot/` (render with `expo-image`, which supports SVG).

| File | Pose | Use it for |
|------|------|------------|
| `hello.svg` | Waving | Welcome, sign-in, onboarding, profile header |
| `cheer.svg` | Happy eyes, open grin, sparkles | Check-in success, badge earned, trip completed, settled up |
| `explore.svg` | Looking at a yellow flag | Empty states, "Start your day", no trips yet |
| `oops.svg` | Sweat drop, wobbly mouth | Errors, offline, permission denied, sync issues |
| `mark.svg` | Neutral | Small spots: tab header, loading, splash |

Rules:
- Max one mascot per screen; never next to dense data (budget tables, expense lists).
- Size 120–200 pt in empty states, 64–96 pt inline.
- Keep the shapes and colours as drawn; don't recolour per screen.
- App icon, splash and Android adaptive/monochrome icons in `assets/images/` are exported from the same artwork.

## Component inventory (`src/ui`)

| Component | Notes |
|-----------|-------|
| `Screen` | Safe area, background, optional large title header |
| `Text` | Variant prop maps to type tokens |
| `Button` | `primary / secondary / ghost / danger`, `sm / md / lg`, loading state, haptic |
| `IconButton` | Requires `accessibilityLabel` |
| `Card` (compound) | `Card.Header`, `Card.Body`, `Card.Footer` |
| `Chip`, `ChipGroup` | Single/multi select |
| `SegmentedControl` | Native via `@expo/ui` where available |
| `MoneyText` | Formats `Money` with `Intl`, tabular numbers, sign colouring |
| `MoneyInput` | Keypad-driven integer minor units, never floats |
| `ProgressBar`, `BudgetRing` | Colour state from ratio |
| `Avatar`, `AvatarStack` | Initials fallback |
| `ListRow` | Leading icon/avatar, title, subtitle, trailing value/chevron |
| `EmptyState` | Mascot pose (default `explore`), message, action |
| `Skeleton` | Shimmer placeholder |
| `Sheet` | Wraps native form sheet / bottom sheet |
| `SyncBadge` | `pending / failed` dot on items |
| `MapView` + `RoutePolyline`, `PhotoMarker`, `PlaceMarker`, `CheckInMarker` | In `src/ui/map` via adapter |
| `PointsBurst` | Animated "+N pts" |

## Empty / error / loading states

Every list screen defines all three. Copy examples:
- No trips: "Where to next? Plan your first trip."
- No expenses: "No spending yet. Tap + to log your first expense."
- Not recording: "Start your day to draw your route on the map."
- Location denied: explain why + "Open settings".

## Accessibility checklist

- All money read as full phrase ("twelve dollars fifty, over budget").
- Map has a list alternative (legs list, stops list).
- Colour is never the only state signal (icons + text on budget states).
- Respect reduced motion: replace springs with fades.
- Mascot images are decorative: `accessible={false}`; the message text carries the meaning.
