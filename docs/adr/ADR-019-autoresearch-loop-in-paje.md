---
type: ADR
id: LAG-ADR-019
title: "ADR-019: The Autoresearch Loop Is One paje Command That Proposes, Measures and Decides"
description: "Port the removed supervisor to paje as one command; the owner still chooses the first real target, the proposer and the milestone."
repo: lago
status: proposed
date: 2026-12-30
tags: [adr, autoresearch, paje, loop, sandbox]
related:
  - docs/intent.md
  - docs/research/autoresearch-loop.md
  - docs/adr/ADR-015-hkit-scope-and-no-platform-cli.md
---

# ADR-019: The Autoresearch Loop Is One `paje` Command

## Status
**Proposed (2026-12-30).** Questions below are open. Nothing is built.

## Context
`intent.md` puts learning and autoresearch at the end of the ADLC, and `ADR-015` gives
autoresearch and its model proposer to `paje`. `paje` can measure (A/A calibration, paired
runs, a keep or discard rule) but nothing proposes a change, applies it, runs it and keeps or
reverts it. The supervisor that did this was removed from `chapeleira` and not ported.
Details and earlier runs: `docs/research/autoresearch-loop.md`.

## Decision (proposed)
Port the removed supervisor to Bun/TS as a command in `paje` (`PAJ-S-005`). It reads a
frozen contract, lets a proposer change one file, checks scope, runs the gates, measures the
candidate against the current best in pairs, keeps or reverts, and writes a ledger.

Already settled by existing contracts, so not asked:

- The command runs without GitHub; a workflow may only call it (`intent.md` §1).
- A model proposer runs only inside an OS sandbox, and one GPU job runs at a time (`paje`
  intent and vision).
- A failed restore stops the run (`paje` intent).
- The loop holds no token and never pushes. `autoresearch/*` pull requests are merged by the
  owner (`paje` intent).

## Options considered
| Option | Gain | Cost |
| --- | --- | --- |
| **A. Port the supervisor to `paje` (recommended)** | tested behaviour is kept, one owner as `ADR-015` says | a rewrite from Rust to TypeScript |
| B. Restore it in `chapeleira` and call it from `paje` | no rewrite | reverses `ADR-015` and puts a model loop back in the deterministic floor |
| C. A small new script like the public project | least code | loses the scope check, paired decision and sandbox already learned |

## Consequences
- **Improves:** a change to a kernel, prompt or rule can be tried and measured without the
  owner watching.
- **Degrades:** `paje` runs model-written code, and unattended runs use GPU time or quota.
- **Rollback:** remove the command; nothing else calls it.
- **Exit:** one real run produces a ledger of at least 10 rows, and no kept change fails its
  confirmation run.

## Questions (round 1)

### Q1. What is the first real target?
Status: open

- A: a Metal kernel file in `capoeira`.
- B: the judge criteria and threshold of `saci`.
- C: agent instruction files, scored by the config evals.

Recommendation: **A**, because it is what the loop was built for and already ran on. The gold
set for B is too small to stay honest over many rounds, and C is easy to game. A needs the
decode benchmark ported from Python and runs on the Mac, and earlier runs found little gain.

### Q2. Which model proposes the changes?
Status: open

- A: only the local model served by `capoeira`.
- B: a frontier model through a subscription may also propose.

Recommendation: **A**, because a run costs no money and no quota. The proposer sits behind a
port, so another model can be added later.

### Q3. Which milestone?
Status: open

- A: `v1.0`.
- B: `v0.4`.

Recommendation: **A**, because `v0.4` is close to its release and this would delay it.
