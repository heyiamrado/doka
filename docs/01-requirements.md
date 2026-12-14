# 01 — Requirements

IDs are referenced from checkpoints and tests (e.g. `FR-EXP-03`).

## User stories

### Trips & itinerary
- **US-01** As an organizer, I create a trip with name, destination, dates, and base currency.
- **US-02** As an organizer, I add days and stops (places) in order, with planned time and expected cost.
- **US-03** As a member, I reorder stops by drag and see them on a map.
- **US-04** As an organizer, I invite friends with a link or 6-character code.

### Budget
- **US-10** As a traveler, I set an overall budget and per-category budgets.
- **US-11** As a traveler, I see expected vs actual per category, per day, and total, with % used.
- **US-12** As a traveler, I get a warning when a category passes 80 % and 100 %.

### Expenses & split
- **US-20** As a member, I log an expense in any currency; it converts to the trip base currency.
- **US-21** As a member, I choose who paid and how it is split (equal / exact / % / shares) among chosen members.
- **US-22** As a member, I see my balance (owed / owing) and a minimal list of transfers to settle.
- **US-23** As a member, I mark a settlement as paid.
- **US-24** As a member, I attach a receipt photo.
- **US-25** As a member, I link an expense to a planned stop so its actual cost appears next to its expected cost.

### Journey map
- **US-30** As a traveler, I press "Start day" and the app records my route while open.
- **US-31** As a traveler, I see my route drawn on the map, coloured by leg (between check-ins).
- **US-32** As a traveler, I take or pick a photo and it is pinned on the map at the place it was taken.
- **US-33** As a traveler, I tap a leg to see its photos, distance, and duration.
- **US-34** After the trip, I replay the journey day by day.

### Check-ins & points
- **US-40** As a traveler, I check in at a place when I am within its radius.
- **US-41** As a traveler, I earn points for check-ins with bonuses (first visit, planned stop, streak, group check-in).
- **US-42** As a group member, I see a trip leaderboard.
- **US-43** As a traveler, I earn badges (e.g. "5 countries", "10 check-ins in a day").

## Functional requirements

### Auth & profile — `FR-AUTH`
| ID | Requirement |
|----|-------------|
| FR-AUTH-01 | Sign up / sign in with email + password via Supabase Auth. |
| FR-AUTH-02 | Session persisted securely (`expo-secure-store`), auto refresh. |
| FR-AUTH-03 | Profile: display name, avatar, home currency. |

### Trips — `FR-TRIP`
| ID | Requirement |
|----|-------------|
| FR-TRIP-01 | CRUD trip; fields: name, destination (place), start/end date, base currency, cover image, status. |
| FR-TRIP-02 | Trip status machine: `planning → active → completed → archived` (see domain model). |
| FR-TRIP-03 | Days auto-generated from date range; editable. |
| FR-TRIP-04 | Stops: place, day, order, planned start time, duration, notes, expected cost, category. |
| FR-TRIP-05 | Reorder stops within and across days. |
| FR-TRIP-06 | Invite via deep link `tripwithdoka://join/<code>` and code entry. |
| FR-TRIP-07 | Roles: `owner`, `editor`, `viewer`. Only owner deletes trip / changes roles. |

### Budget — `FR-BUD`
| ID | Requirement |
|----|-------------|
| FR-BUD-01 | Budget total and per category in base currency. |
| FR-BUD-02 | Expected = sum of stop expected costs + manual planned items per category. |
| FR-BUD-03 | Actual = sum of expenses converted to base currency. |
| FR-BUD-04 | Variance = actual − expected; shown per stop, day, category, trip. |
| FR-BUD-05 | Threshold alerts at 80 % and 100 % (local notification, once per threshold). |

### Expenses — `FR-EXP`
| ID | Requirement |
|----|-------------|
| FR-EXP-01 | Expense: amount (minor units), currency, fx rate snapshot, base amount, category, title, date, payer, optional stop, optional receipt. |
| FR-EXP-02 | Split methods: `equal`, `exact`, `percent`, `shares`. Sum of shares must equal base amount exactly (remainder cents distributed deterministically). |
| FR-EXP-03 | Balances per member = paid − owed. |
| FR-EXP-04 | Settle-up suggestions minimise number of transfers. |
| FR-EXP-05 | Settlements recorded as special entries; affect balances. |
| FR-EXP-06 | Works offline; synced via outbox. |

### Journey — `FR-JRN`
| ID | Requirement |
|----|-------------|
| FR-JRN-01 | Foreground location tracking during an active "day session". |
| FR-JRN-02 | Points filtered (accuracy ≤ 50 m, min distance 10 m, min interval 5 s) and batched to server. |
| FR-JRN-03 | A leg starts at session start or a check-in and ends at the next check-in or session end. |
| FR-JRN-04 | Route simplified (Douglas–Peucker) for display; raw points kept. |
| FR-JRN-05 | Photo: location from EXIF if present, else current location; attached to leg by timestamp. |
| FR-JRN-06 | Replay: animate polyline + photos for a selected day. |

### Check-ins & gamification — `FR-CHK`
| ID | Requirement |
|----|-------------|
| FR-CHK-01 | Check-in allowed when distance to place ≤ place radius (default 150 m) and GPS accuracy ≤ 75 m. |
| FR-CHK-02 | Server re-validates distance (PostGIS) before awarding points. |
| FR-CHK-03 | Reject mocked locations (Android `mocked` flag) and repeat check-in at same place within 6 h. |
| FR-CHK-04 | Points by rule engine (base by category + bonuses). Ledger is append-only. |
| FR-CHK-05 | Trip leaderboard and user lifetime total. |
| FR-CHK-06 | Badges evaluated after each check-in. |

## Non-functional requirements

| ID | Area | Requirement |
|----|------|-------------|
| NFR-01 | Performance | Cold start < 2.5 s on mid-range Android; lists 60 fps with FlashList. |
| NFR-02 | Offline | Expenses, check-ins, photos, track points usable offline; no silent data loss. |
| NFR-03 | Battery | Foreground tracking ≤ 8 %/hour on mid-range device (balanced accuracy, distance filter). |
| NFR-04 | Security | Row-level security on every table; members only see their trips. Storage paths scoped by trip id. |
| NFR-05 | Privacy | Location only recorded during explicit day session; user can delete track data. Clear permission rationale screens. |
| NFR-06 | Money | All money as integer minor units; no floating point arithmetic on money. |
| NFR-07 | i18n | Currency and date formatting via `Intl`; strings centralised for later translation. |
| NFR-08 | Accessibility | Dynamic type, 44 pt touch targets, labels on icon buttons, contrast AA. |
| NFR-09 | Quality | TypeScript strict; domain logic unit-tested ≥ 90 % lines. |
