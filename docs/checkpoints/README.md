# Build Checkpoints

**Frontend first** ([ADR-0006](../adr/0006-frontend-first-local-repositories.md), [ADR-0007](../adr/0007-ui-first-phase-a.md)): Phase A designs and builds the complete mobile UI/UX on demo data, Phase B plugs in the Express API backend (ADR-0013) behind the same repository interfaces, Phase C hardens and ships.

```mermaid
flowchart LR
  subgraph A["Phase A — Mobile UI/UX (demo data)"]
    CP00[00 Setup] --> CP01[01 Design system & shell]
    CP01 --> CP02[02 Local data & mock auth]
    CP02 --> CP03[03 Trips & members]
    CP03 --> CP04[04 Itinerary & places]
    CP00 --> CP05[05 Money UI]
    CP05 --> CP06[06 Expenses & split]
    CP03 --> CP06
    CP06 --> CP07[07 Budget]
    CP04 --> CP07
    CP04 --> CP08[08 Journey map]
    CP08 --> CP09[09 Photos & legs]
    CP08 --> CP10[10 Check-ins & points]
    CP09 --> CP11[11 Badges, leaderboard, replay]
    CP10 --> CP11
  end
  subgraph B["Phase B — Backend"]
    CP12[12 Express API & real auth] --> CP13[13 Planning sync]
    CP13 --> CP14[14 Outbox & finance sync]
    CP14 --> CP15[15 Journey & gamification sync]
  end
  subgraph C["Phase C — Ship"]
    CP16[16 Hardening] --> CP17[17 Dev build & release]
  end
  CP11 --> CP12
  CP15 --> CP16
```

## Milestones

| Milestone | Checkpoints | Demo |
|-----------|-------------|------|
| M1 App skeleton | 00–02 | Themed app with every screen reachable, mock sign-in |
| M2 Plan & money | 03–07 | Plan trips, log and split expenses, budget dashboard — on the phone |
| M3 Journey & play | 08–11 | Record a day, photos on route, check-ins, points, replay — full app on local data |
| M4 Backend | 12–15 | Real accounts, group trips across devices, offline sync, server-verified points |
| M5 Ship | 16–17 | Background tracking, TestFlight / Play internal, store |

## Working a checkpoint (prompt for a coding session)

> Read `docs/PROGRESS.md`, then the current checkpoint file and every doc listed under "Read first". Implement only that checkpoint's tasks following `docs/08-project-structure-and-conventions.md`. When done, verify each acceptance criterion, run typecheck/lint/tests, and update `docs/PROGRESS.md`.

## Checkpoint template

```md
# CPxx — Title

**Goal:** one sentence.

## Read first
- links to the exact doc sections

## Tasks
1. …

## Acceptance criteria
- [ ] …

## Out of scope
…
```
