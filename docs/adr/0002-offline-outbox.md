# ADR-0002 — Offline writes through a SQLite outbox

- Status: Accepted
- Date: 2026-12-14

## Context
Travellers are often offline (roaming off, subway, mountains). Expenses, check-ins, photos and track points must never be lost. A full sync engine (bi-directional, CRDT) is heavy for v1.

## Decision
- Reads: TanStack Query cache persisted to SQLite.
- Writes for offline-critical entities: client-generated UUID (`expo-crypto` `randomUUID`) + optimistic cache update + command appended to a SQLite outbox; a processor drains it with backoff. Server writes are idempotent upserts.
- Other edits are online-only with optimistic update and rollback.

## As built (2026-12-20)
The outbox and the cached data live in the expo-sqlite kv store through zustand persist (the local DB already works this way), not in separate SQL tables; see doc 06 “As built”. Server writes are idempotent PUTs on ids made on the phone, newest `updatedAt` wins.

## Consequences
- Each offline-capable entity needs: client id, idempotent server write, outbox handler, sync state in UI.
- Conflicts resolved by last-write-wins on `updated_at`; acceptable because expenses are mostly edited by their creator.
- Upgrade path: replace with PowerSync/ElectricSQL later without touching domain or UI (repositories hide it).

## Alternatives considered
- **PowerSync / ElectricSQL**: true local-first, but requires dev build/native modules and extra service; revisit after v1.
- **WatermelonDB**: needs native module, not in Expo Go.
- **Online-only**: unacceptable for travel use.
