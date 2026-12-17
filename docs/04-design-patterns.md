# 04 — Design Patterns

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

Every pattern here has a concrete home in the codebase. If you can't point to where it lives, don't add it.

## Summary

| Pattern | Where | Problem it solves |
|---------|-------|-------------------|
| Feature-sliced modules | `src/features/<context>` | Keeps each bounded context self-contained |
| Layered / Clean architecture | `ui → hooks → domain`, `hooks → data → lib` | Domain logic testable without React or network |
| Repository | `features/*/data/*-repository.ts` | One place for Supabase/SQLite access and mapping |
| Data Mapper (DTO ↔ entity) | `features/*/data/mappers.ts` | snake_case rows → camelCase domain types, Money/GeoPoint construction |
| Value Object | `src/domain/money.ts`, `geo-point.ts` | Safe money math, valid coordinates |
| Strategy | `finance/domain/split/*` | Interchangeable split methods |
| Chain of Responsibility / Rule engine | `gamification/domain/points-rules.ts` | Composable points bonuses |
| Specification | `gamification/domain/badge-specs.ts`, `check-in-guard.ts` | Reusable boolean business rules |
| State Machine | `planning/domain/trip-status.ts`, `journey/domain/session-machine.ts` | Legal transitions only |
| Command + Outbox | `src/lib/outbox` | Durable offline writes, retries, idempotency |
| Observer / Pub-Sub | Supabase Realtime → query invalidation; LocationService → store | Live group updates, live route |
| Adapter | `src/lib/places/places-adapter.ts`, `src/lib/maps` | Swap Google ↔ Mapbox, MapLibre ↔ other map SDKs (ADR-0011) |
| Facade | `src/lib/location/location-service.ts`, `src/lib/media/media-service.ts` | Hide permission/filter/buffer complexity |
| Singleton (module-scoped) | supabase client, query client, location service | One instance per app |
| Factory | `createExpense(input)`, `createCheckIn(...)` | Build valid aggregates with generated ids + invariants |
| View-model hooks | `features/*/hooks/use-*.ts` | Screens stay dumb; logic composable |
| Composition (`children`) | `src/ui` (`Card`, `EmptyState`) | Flexible UI without content props |

## Details & sketches

Code sketches below are illustrative; follow the project rule of no comments in code.

### Value Object — Money

```ts
export type CurrencyCode = string & { readonly __brand: 'CurrencyCode' };

export type Money = Readonly<{ amountMinor: number; currency: CurrencyCode }>;

export const money = (amountMinor: number, currency: CurrencyCode): Money => {
  if (!Number.isInteger(amountMinor)) throw new Error('Money must be integer minor units');
  return Object.freeze({ amountMinor, currency });
};

export const add = (a: Money, b: Money): Money => {
  if (a.currency !== b.currency) throw new Error('Currency mismatch');
  return money(a.amountMinor + b.amountMinor, a.currency);
};
```

Minor-unit exponent per currency comes from `Intl.NumberFormat(..., { style: 'currency', currency }).resolvedOptions().maximumFractionDigits` (JPY = 0, USD = 2, KWD = 3).

### Strategy — Split methods

```ts
export interface SplitStrategy<I> {
  readonly method: SplitMethod;
  validate(total: number, input: I): ValidationResult;
  allocate(total: number, input: I): Allocation[];
}

export const splitStrategies = {
  equal: equalSplit,
  exact: exactSplit,
  percent: percentSplit,
  shares: sharesSplit,
} satisfies Record<SplitMethod, SplitStrategy<any>>;
```

All strategies use the **largest remainder method** so allocations sum exactly to the total. Details in `features/group-split.md`.

### Rule engine — Points

```ts
export type PointsContext = { checkIn: CheckIn; place: Place; history: CheckInHistory; group: GroupContext };
export type PointsRule = { key: string; apply(ctx: PointsContext): number };

export const pointsRules: PointsRule[] = [baseByCategory, firstVisitBonus, plannedStopBonus, streakBonus, groupCheckInBonus];

export const scoreCheckIn = (ctx: PointsContext) =>
  pointsRules.map(r => ({ ruleKey: r.key, points: r.apply(ctx) })).filter(e => e.points !== 0);
```

The same rules are implemented in SQL inside `check_in` RPC (server is source of truth). The TS version gives an instant optimistic preview. A shared test fixture (`points-cases.json`) is run against both to keep them in sync.

### Specification — Check-in guard

```ts
export type Spec<T> = (t: T) => true | { reason: CheckInRejection };

export const canCheckIn = all(withinRadius, accurateEnough, notMocked, notDuplicateWithin(6 * HOUR), tripIsActive);
```

### State machine — Trip status

```ts
const transitions = {
  planning: ['active'],
  active: ['completed'],
  completed: ['active', 'archived'],
  archived: ['completed'],
} as const satisfies Record<TripStatus, readonly TripStatus[]>;

export const canTransition = (from: TripStatus, to: TripStatus) => (transitions[from] as readonly TripStatus[]).includes(to);
```

No library needed; plain typed tables. Also used for `DaySession` and `CheckIn` states.

### Command + Outbox

```ts
export type OutboxCommand =
  | { type: 'expense.upsert'; payload: ExpenseDTO }
  | { type: 'expense.delete'; payload: { id: string } }
  | { type: 'settlement.upsert'; payload: SettlementDTO }
  | { type: 'checkin.create'; payload: CheckInDTO }
  | { type: 'photo.upload'; payload: { photoId: string; localUri: string; row: PhotoDTO } }
  | { type: 'track.append'; payload: { sessionId: string; points: TrackPointDTO[] } };

export const handlers: { [K in OutboxCommand['type']]: (p: Extract<OutboxCommand, { type: K }>['payload']) => Promise<void> } = { … };
```

Each handler is idempotent (upsert on client UUID). Processing algorithm in doc 06.

### Adapter — Places

```ts
export interface PlacesProvider {
  search(query: string, near?: GeoPoint): Promise<PlaceSummary[]>;
  details(providerId: string): Promise<PlaceDetails>;
  nearby(point: GeoPoint, radiusM: number): Promise<PlaceSummary[]>;
}
```

`GooglePlacesProvider` calls our Edge Function. A `MockPlacesProvider` is used in tests and offline demo mode.

### Facade — LocationService

Screens never call `expo-location` directly. They call `useDaySession()` which talks to `LocationService.start/stop/subscribe`. The facade hides permission flows, filtering, buffering and the foreground vs background implementation (Strategy inside the facade, chosen by `Constants.executionEnvironment`).

### Observer — Realtime

One subscription per open trip: `supabase.channel('trip:<id>')` listening to `expenses`, `check_ins`, `stops`, `trip_members`. On change → `queryClient.invalidateQueries({ queryKey: tripKeys.detail(id) … })`. Never write realtime payloads straight into state; always go through the query cache.

### View-model hook

```ts
export function useTripBudget(tripId: string) {
  const expenses = useExpenses(tripId);
  const stops = useStops(tripId);
  const budget = useBudgetCategories(tripId);
  return useMemo(() => computeBudgetSummary(budget.data, stops.data, expenses.data), [budget.data, stops.data, expenses.data]);
}
```

Screens consume `useTripBudget` and render; `computeBudgetSummary` is a pure domain function with unit tests.

## Anti-patterns to avoid

- Calling `supabase.from(...)` inside a component or screen.
- Floats for money, `toFixed` for rounding money.
- Storing derived values (balances, budget totals) in Zustand.
- Writing realtime payloads directly into component state.
- Putting business rules in SQL only *or* TS only when both need them (points): keep the shared fixture.
- God-stores: one Zustand store per concern, small.
