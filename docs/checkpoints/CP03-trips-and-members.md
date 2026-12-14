# CP03 — Trips & Members (UI)

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** the trips home, the create-trip flow and trip settings look and feel finished, running on demo data.

## Read first
- [02 Domain model → Trip, TripMember, Trip state machine](../02-domain-model.md)
- [features/trips-and-itinerary.md](../features/trips-and-itinerary.md) → wizard, members, status
- [07 UI → My trips, navigation map](../07-ui-ux-design-system.md)


## Tasks
1. My trips screen: Upcoming / Active / Past segments, a hero card for the active trip (Doka, dates, "Day 2 of 5"), compact trip cards, "New trip" button, skeleton loading and empty state.
2. Create trip flow (modal, step by step): destination, dates (native date picker), currency, optional budget, invite guests by name. Saving adds the trip to the demo data and opens it.
3. Trip header: name, destination, dates, member avatars.
4. Trip settings: edit info, members list with role pills, add guest, invite card (code + native share sheet), status buttons, delete with confirmation.
5. Join with code screen: code input with paste, trip preview card, join button (joins a demo trip).
6. Viewer mode preview: a dev toggle that hides edit controls, so the role-aware layout can be designed.

## Acceptance criteria
- [ ] Every Trips screen has finished loading, empty and error states in light and dark mode.
- [ ] Create trip → the new trip appears in the list and opens.
- [ ] Layouts hold up with long trip names and large text sizes.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Later (backend phase)
- Trip status state machine and `DateRange` rules with tests (CP13).
- `createTrip` factory generating days, budget categories and owner membership on the server (CP13).
- Real invites and joining another user's trip (CP13).
