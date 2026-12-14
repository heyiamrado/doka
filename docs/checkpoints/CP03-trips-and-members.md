# CP03 — Trips & Members (UI)

**Goal:** create, list, edit trips; members, roles and invite UI — all on local repositories.

## Read first
- [02 Domain model → Trip, TripMember, Trip state machine](../02-domain-model.md)
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → wizard, members, status
- [07 UI → My trips, navigation map](../07-ui-ux-design-system.md)

## Tasks
1. Domain: `planning/domain/trip.ts`, `trip-status.ts` state machine + tests, `DateRange` value object + tests, `createTrip` factory (generates days + 6 default budget categories + owner membership).
2. `TripRepository` local implementation: list, get, create, update, setStatus, members, addGuest, setRole, removeMember.
3. Hooks: `useTrips`, `useTrip`, `useCreateTrip`, `useUpdateTrip`, `useMembers`.
4. My trips screen: segmented Upcoming / Active / Past, hero card for active trip, FAB "New trip", loading/empty states.
5. Create trip wizard (destination as text + optional pick from seeded places, dates, currency, budget, guests).
6. Trip settings: info edit, members list, roles, add guest, invite card (code + native share sheet; joining is simulated by a "Join with code" screen that works against local data), status transitions, delete.
7. Role-aware UI: viewers see no edit controls.

## Acceptance criteria
- [ ] Creating a 5-day trip produces 5 days + 6 categories + owner membership.
- [ ] Status buttons only offer transitions allowed by the state machine.
- [ ] Switching the demo user's role to viewer hides all edit controls.

## Out of scope
Real invites across devices (CP13).
