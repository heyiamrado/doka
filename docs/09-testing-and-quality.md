# 09 — Testing & Quality

> **2026-12-17:** the backend is the Express API (ADR-0013), not Supabase. Read Supabase terms as: RLS → `member(roles)` middleware + access tests; RPC / security definer function → API service in a transaction; Edge Function → API proxy route; Storage → private S3 bucket with presigned URLs; Realtime → Socket.IO room per trip; pgTAP → Vitest + Supertest.

## Test pyramid

| Layer | Tool | Scope | Target |
|-------|------|-------|--------|
| Domain unit | Jest | money, split strategies, settle-up, budget summary, points rules, check-in guard, state machines, route simplification, leg assignment | ≥ 90 % lines, all edge cases |
| Repository / outbox | Jest with mocked Supabase + in-memory SQLite | mapping, idempotency, backoff, failure states | key paths |
| Component | React Native Testing Library | MoneyInput, split editor, budget row, check-in sheet states | critical interactive components |
| Database | pgTAP (`supabase test db`) | RLS policies, `upsert_expense`, `check_in`, `member_balances`, `rebuild_legs` | every policy + RPC |
| E2E | Maestro | golden flows on a dev build | 5 flows |

## Must-have test cases

### Money & split
- Equal split of 100 cents among 3 → `[34, 33, 33]`, deterministic order by member id.
- Percent split 33.33/33.33/33.34 of 1000 → sums to 1000.
- Shares 1:2:3 of 0.01 → still sums exactly.
- Exact split not summing → validation error with difference.
- JPY (0 decimals) and KWD (3 decimals) conversions.

### Settle-up
- Balances `[+50, −30, −20]` → 2 transfers.
- All zero → no transfers.
- Sum of balances must be 0, else throw.
- Number of transfers ≤ n − 1.

### Budget
- Category with no limit → no warning state.
- Expense linked to a stop shows on that stop's variance.
- Deleted expenses excluded.

### Check-in
- Inside radius + good accuracy → allowed.
- Edge: distance = radius + accuracy allowance → allowed; +1 m → rejected.
- Mocked → rejected. Duplicate within 6 h → rejected; after 6 h → allowed.
- Trip not active → rejected.
- Points fixture `points-cases.json` passes in both Jest and pgTAP.

### Journey
- Filter drops points with accuracy > 50 m and speed jumps > 200 km/h.
- Douglas–Peucker keeps endpoints and reduces a straight line to 2 points.
- Photo at 10:05 belongs to leg spanning 10:00–10:30.

### Outbox
- Enqueue offline → item pending → go online → processed → removed.
- Same command processed twice → single server row.
- Permanent error → `failed`, visible in sync issues.

## Golden E2E flows (Maestro)

1. Sign up → create trip → add 3 stops → reorder.
2. Invite: copy code → second account joins.
3. Add expense in foreign currency, split by shares → balances update → settle up.
4. Start day → (mock location route) → check in → points shown → end day → leg visible.
5. Airplane mode: add expense + photo → reconnect → synced.

### Running the flows (2026-12-21)
- Flows live in `e2e/` (`1-plan-trip`, `2-invite`, `3-money`, `4-journey`, `5-offline`); shared steps in `e2e/common/` (open the dev build on Metro, sign up a fresh account, plan a trip to Tokyo, add a stop by pin, sign out). Only top-level files run as tests.
- Maestro 2.14 and Microsoft OpenJDK 17 are installed on **Windows** (`%USERPROFILE%\maestro`), because WSL can't reach the Windows adb server that owns the USB phone. `npm run e2e` (all) or `npm run e2e 3-money.yaml` (one) runs them from WSL through `scripts/e2e.sh`, which first sets `adb reverse` for 8081 / 4000 / 9100 and turns Maestro's analytics off.
- Needs: the dev build installed, Metro and the API running, the phone on USB.
- Each flow starts from a cleared app and signs up a new `e2e.<run>@example.com` account (password `Doka-test-2026`), so runs never depend on each other; these accounts stay in the dev database.
- The app has no `testID`s; flows target visible text and accessibility labels.
- Flow 1's reorder is a long-press drag (no buttons), so it is the most timing-sensitive step.
- Flow 4 plans the trip from today (picks today in the date dialog), checks in through the dev **Teleport to place** screen, then ends the day. A real mock location (Maestro `setLocation`) is refused by design (`mocked_location`), so that CP15 check stays manual.
- Flow 5 adds `e2e/media/receipt.png` to the gallery, uses airplane mode, and taps the first picker thumbnail by position (the system photo picker has no stable labels).

## Definition of Done (every checkpoint)

- [ ] Acceptance criteria in the checkpoint file pass.
- [ ] `npm run typecheck && npm run lint && npm test` green.
- [ ] New DB objects have RLS + pgTAP tests.
- [ ] Loading, empty, error states implemented for new screens.
- [ ] Tested on a physical device via Expo Go (and dev build when relevant).
- [ ] Dark mode checked.
- [ ] `docs/PROGRESS.md` updated; docs changed if behaviour changed.
