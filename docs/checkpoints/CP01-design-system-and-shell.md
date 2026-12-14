# CP01 — Design System & App Shell

**Goal:** themed primitives and the full navigation skeleton with placeholder screens, so every later checkpoint only fills screens in.

## Read first
- [07 UI/UX & design system](../07-ui-ux-design-system.md) (all)
- [04 Design patterns → Compound components](../04-design-patterns.md)

## Tasks
1. `src/ui/theme/tokens.ts` (colour light/dark, space, radius, type, motion) and `useTheme()` hook based on `useColorScheme`.
2. Primitives: `Screen`, `Text`, `Button`, `IconButton`, `Card`, `Chip`/`ChipGroup`, `SegmentedControl`, `ListRow`, `Avatar`/`AvatarStack`, `ProgressBar`, `EmptyState`, `Skeleton`, `Sheet`.
3. `MoneyText` and `MoneyInput` stubs (wired to Money in CP05).
4. Route tree from doc 07 with placeholder screens (title + EmptyState).
5. Tabs: Trips · Explore · Profile. Trip detail layout with segmented Plan · Budget · Split · Journey · Points.
6. A hidden `dev/gallery` route showing all primitives in light & dark.

## Acceptance criteria
- [ ] Every route in doc 07 is reachable by navigation (or deep link) and renders.
- [ ] Gallery shows all primitives; dark mode correct.
- [ ] No raw hex colours outside `tokens.ts` (grep check).
- [ ] Touch targets ≥ 44 pt; icon buttons have accessibility labels.

## Out of scope
Data, auth gating (CP02).
