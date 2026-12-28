---
type: ADR
id: LAG-ADR-004
title: "ADR-004: Alpha Snapshot & Beta Dogfood Backlog (2026-12-28)"
description: "Honest snapshot of repository status at alpha close and real dogfood findings queued for beta so new sessions start with zero drift."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, alpha, beta, backlog, dogfood, status]
---

# ADR-004: `alpha` Snapshot & `beta` Dogfood Backlog (2026-12-28)

## Status
Accepted (2026-12-28)

## Current Ecosystem Snapshot
- **All 8 repositories in `Xbuka` (`Boiuna`) are `PUBLIC`:** `.github`, `lago`,
  `quilombo`, `chapeleira`, `escarlate`, `tempo`, `capoeira`, `paje`.
- **All 7 Boiuna repos released at `v0.0.1-alpha` with zero contract drift:**
  all 7 `alpha` milestones are `status: done` and all 13 `alpha` specs are
  `delivery: verified` (enforced fail-closed by `validate_adlc.ts`).
- **Global roadmap (`alpha` → `v1.0`) lives canonically in `lago/docs/milestones/`.**
- **Live tracking (Plane 2 + deterministic view):**
  - GitHub Project Board: https://github.com/orgs/Xbuka/projects/1 (seeded with 7 `state:ready` `beta` issues across `chapeleira`, `tempo`, `escarlate`, and `quilombo`).
  - Live snapshot file: `STATUS.md` (generated via `quilombo/scripts/status.ts --github`).
- **Sub-1-page `AGENTS.md`** deployed across all 7 repos pointing to `Xbuka/lago` (`ref: main`).

## Verified `beta` Dogfood Backlog
1. **Legacy path literals (`<home>/.../alti`):** replace hardcoded literals in
   `tempo/src/tempo_data/evidence.py` (and its 3 matching Bronze-guard tests) via
   env/config (`TEMPO_PROTECTED_PATHS`) **without weakening Bronze RO protection**; clean
   legacy hook fixtures in `chapeleira/tests/fixtures/hooks/` and `chapeleira/crates/hkit-core/`.
2. **Schema deduplication:** migrate runtime-referenced local `schemas/*.json` in
   `chapeleira`, `escarlate`, and `tempo` to consume canonical schemas from `lago` / `quilombo`.
3. **`escarlate/projects/grio` `muontrap` path constraint:** native C build fails when
   `$PWD` contains spaces (e.g. `Arma Escarlate`); `mise run preflight` warns today —
   decide on space-free checkout or replacing `muontrap` in `v0.3`.
4. **`escarlate/projects/grio` `test/grio/setup/plan_test.exs`:** requires authenticated
   `origin` remote in local temp test runs (passes in GitHub Actions).
5. **Local inference availability:** `capoeira` release binary is not yet built/running
   on `127.0.0.1:8081` (scheduled for `v0.2`).
6. **Legacy `escarlate` history:** commit `ae3c8d2` contains 12 reviewed synthetic unit-test
   canary strings (zero real secrets). Optional history note only.

## Next Session Kickoff (`beta` Priorities)
1. **Wire `lago` into sibling repos:** add `brain.repo: Xbuka/lago` (`ref: main`),
   sub-1-page `AGENTS.md`, `REVIEW.md` / `.github/copilot-instructions.md` across
   `chapeleira`, `escarlate`, `tempo`, `capoeira`, and `paje` (plus optional capture of
   Copilot Code Review into the `Review` PR Artifact).
2. **Start `beta` in `chapeleira` (`CHA-M-BETA`):** `capi` distributed guardrails +
   RED/`tests_frozen` hook + OS sandbox hardening; `viny` AST slicing; `caimana` `verify`
   receipts; `indio` read-from-`main` (`Xbuka/lago`) CLI behind a `ContractStore` Port.
3. **Clear the `beta` dogfood backlog** (env-driven `TEMPO_PROTECTED_PATHS`, `schemas/`
   deduplication, `chapeleira` legacy hook fixtures).
4. **Owner-only OpenTofu automation:** configure `TOFU_GITHUB_TOKEN` in `Xbuka/quilombo`
   so `tofu.yml` imports and manages all 8 `Xbuka` repos & Rulesets declaratively.
