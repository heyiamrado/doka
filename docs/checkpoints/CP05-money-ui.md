# CP05 — Money UI

**Phase A — UI/UX first** ([ADR-0007](../adr/0007-ui-first-phase-a.md)). Screens run on the seeded demo data from CP02; no domain engines, device services or backend work here.

**Goal:** the money building blocks every finance screen uses: showing amounts and typing them in.

## Read first
- [02 Domain model → Money, invariants](../02-domain-model.md)
- [04 Design patterns → Value Object, Strategy](../04-design-patterns.md)
- [features/group-split.md](../features/group-split.md) (all)
- [features/budget.md](../features/budget.md) → definitions, domain function
- [09 Testing → Money & split, Settle-up, Budget](../09-testing-and-quality.md)
- [07 UI/UX design system](../07-ui-ux-design-system.md)

## Tasks
1. `MoneyText`: formats integer minor units with `Intl.NumberFormat` (currency, compact and signed variants, positive/negative tone).
2. `MoneyInput`: big amount display with a custom keypad sheet, currency pill that opens a currency picker sheet (search, recent currencies).
3. Category chips with chunky icons (food, transport, stay, tickets, shopping, other) in the Doka icon style.
4. Add demo expenses, shares, settlements and budget categories for the Tokyo trip to the seed.
5. Show all of these in the dev gallery.

## Acceptance criteria
- [ ] Amounts look right for JPY (no decimals), USD (2) and KHR.
- [ ] Typing an amount never produces a float; values stay integer minor units.
- [ ] Keypad is usable one-handed and with VoiceOver / TalkBack.
- [ ] Checked on the phone in Expo Go, light and dark mode.

## Later (backend phase)
- Full money engine: conversion, half-even rounding, split strategies with largest remainder, balances, settle-up and budget summary, with the doc 09 test cases (CP14).
- Live FX rates (CP14).
