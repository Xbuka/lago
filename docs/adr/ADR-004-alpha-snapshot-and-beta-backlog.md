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
- **Merged on `main` (public, awaiting post-merge `v0.0.1-alpha` tags/releases):**
  - `Xbuka/chapeleira` (`PR #3`, squash `ddf5da3`)
  - `Xbuka/escarlate` (`PR #4`, squash `87fe7eb`)
  - `Xbuka/tempo` (`PR #3`, squash `185a5ee`)
- **Open `feat/alpha` PRs (public):**
  - `Xbuka/quilombo#1` (includes `QUI-S-001..005`, OpenTofu public defaults, Option A PR Artifacts, auto-release, CI OpenTofu)
  - `Xbuka/capoeira#1`
  - `Xbuka/paje#1`
- **Local-only (awaiting GitHub repo creation / `tofu apply` + PR):**
  - `lago` (`feat/alpha`, initialized locally with Intent, Vision, Lore, BDD `glossary.yaml`, 4 ADRs, `REVIEW.md`, `policies/bands.yaml`, `AGENTS.md`)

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
