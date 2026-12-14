# CP01 — Design System & App Shell

**Goal:** themed primitives and the full navigation skeleton with placeholder screens, so every later checkpoint only fills screens in.

## Read first
- [07 UI/UX & design system](../07-ui-ux-design-system.md) (all)

## Tasks
1. `src/ui/theme/tokens.ts` (colour light/dark, space, radius, type, motion) and `useTheme()` hook based on `useColorScheme`.
2. Primitives: `Screen`, `Text`, `Icon`, `Button`, `IconButton`, `Card`, `Chip`/`ChipGroup`, `SegmentedControl`, `ListRow`, `Avatar`/`AvatarStack`, `ProgressBar`, `EmptyState`, `Skeleton`, `Mascot`. Sheets are native `formSheet` routes, not a component. `MoneyText`/`MoneyInput` are built in CP05 with the money domain (YAGNI).
3. Welcome screen designed for real (Doka hero + create account / sign in).
4. Route tree from doc 07 with placeholder screens (title + EmptyState).
5. Native tabs: Trips · Explore · Profile. Trip sections Plan · Budget · Split · Journey · Points as JS tabs with a top segmented bar.
6. A `dev/gallery` route (linked from Profile in dev only) showing all primitives in the current colour scheme.

## Acceptance criteria
- [ ] Every route in doc 07 is reachable by navigation (or deep link) and renders.
- [ ] Gallery shows all primitives; dark mode correct.
- [ ] No raw hex colours outside `tokens.ts` (grep check).
- [ ] Touch targets ≥ 44 pt; icon buttons have accessibility labels.

## Out of scope
Data, auth gating (CP02).
