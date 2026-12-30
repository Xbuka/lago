---
type: ADR
id: LAG-ADR-019
title: "ADR-019: Move the Proven Autoresearch Loop to paje"
description: "The loop that ran in llm-homelab is the base; this decides where its parts live and how it is adapted to capoeira."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, autoresearch, paje, capoeira, loop]
related:
  - docs/intent.md
  - docs/research/autoresearch-loop.md
  - docs/adr/ADR-015-hkit-scope-and-no-platform-cli.md
---

# ADR-019: Move the Proven Autoresearch Loop to `paje`

## Status
**Accepted (2026-12-30)** by the owner, who took both recommendations, on the condition that the
judge approves them. Nothing is built.

## Context
The autoresearch loop works: it ran unattended on the Mac from `llm-homelab`, which is now a
read-only archive. Its parts are split today. `capoeira` has the kernels and gates, `paje`
has part of the bench code, and the supervisor was removed from `chapeleira` following
`ADR-015`, which names `paje` as the owner of autoresearch. Nothing in `Xbuka` can run it.
Runs, lessons and the state of each part: `docs/research/autoresearch-loop.md`.

## Decision
The working loop is the base; it is adapted, not redesigned.

1. **Loop in `paje`.** Port the supervisor to Bun/TS as a command, with its fixtures as the
   parity test, and finish porting the bench and model server code (`PAJ-S-005`).
2. **Target outside the loop.** Gate list, lock, paths and metric move into a contract file
   per target. The `capoeira` contracts and replay patches live in `paje`, so the engine
   carries no harness logic (`PAJ-S-006`).
3. **Same proof as before.** The port counts only when the replay patches give `KEEP`,
   `REVERT`, `REVERT`, `SCOPE` on two runs against `capoeira`. Then the local model runs.
4. **Improve where the runs showed a need:** cheap checks first, hotspot targets, a long
   hypothesis truncated instead of rejected, a non-greedy proposer, an end-to-end confirmation
   before a kept change is promoted, and no Python. The Mac workflow and the GPU clock reader,
   ported to Bun/TS, live in `paje` (`PAJ-S-006`).

Kept from the working setup: local model as proposer, mandatory macOS sandbox, one GPU job
at a time, no token in the loop, and `autoresearch/*` pull requests merged by the owner.

## Options considered
| Option | Gain | Cost |
| --- | --- | --- |
| **A. Loop in `paje` (recommended)** | follows `ADR-015` and the `paje` intent; one stack; other targets can reuse it | the supervisor is rewritten from Rust to TypeScript before it runs again |
| B. Copy everything into `capoeira` and restore the Rust supervisor | closest to what ran, fastest to run again | puts orchestration in the engine repo, against its intent and `ADR-015` |
| C. Keep the supervisor in Rust in `chapeleira`, the rest in `paje` | no rewrite of tested code | reverses `ADR-015` and puts a model loop back in the deterministic floor |

Running it from the archive as it is was not considered: the archive is read-only and the
engine now changes in `capoeira`.

## Consequences
- **Improves:** the engine gets its experiment loop back, in one maintained place.
- **Degrades:** a rewrite can change behaviour; `paje` runs model-written code.
- **Rollback:** remove the command; the archive and its history stay as they are.
- **Exit:** the replay gives the same verdicts twice, then one model run writes a ledger of
  at least 10 rows and no kept change is promoted without its confirmation.

## Questions (round 1)

### Q1. Where does the loop live?
Status: answered
Answer: A, in chat on 2026-12-30: the owner said to approve everything with the recommendations
if the judge approves, and that this covers autoresearch.

- A: in `paje`, with the supervisor ported to TypeScript.
- B: in `capoeira`, copied as it ran, with the Rust supervisor restored.
- C: supervisor in Rust in `chapeleira`, the rest in `paje`.

Recommendation: **A**, because it keeps the decision already made in `ADR-015` and the old
fixtures can prove the port behaves the same.

### Q2. Which milestone?
Status: answered
Answer: A, in the same chat message.

- A: `v1.0`.
- B: `v0.4`.

Recommendation: **A**, because `v0.4` is close to its release and this would delay it.
