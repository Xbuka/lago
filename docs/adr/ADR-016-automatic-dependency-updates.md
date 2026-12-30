---
type: ADR
id: LAG-ADR-016
title: "ADR-016: Automatic Dependency Updates Under the Same Gates as Any Change, and Release Versioning"
description: "Proposal: Renovate opens update pull requests, an automatic reviewer reviews them, the four PR Artifacts are required on every pull request, and everything on main ships with the current milestone."
repo: lago
status: proposed
date: 2026-12-30
tags: [adr, dependencies, renovate, pr-artifacts, review, release, versioning]
related:
  - docs/intent.md
  - docs/adr/ADR-015-hkit-scope-and-no-platform-cli.md
  - docs/specs/LAG-S-012-dependency-update-flow.yaml
---

# ADR-016: Automatic Dependency Updates Under the Same Gates as Any Change

## Status
**Proposed (2026-12-30).** Nothing is implemented. Two questions are open (see below).

## Context
Nothing in `Xbuka` opens a pull request when a dependency releases a new version.
Read from `main` of the repos on 2026-12-30:

- `pr-artifacts` (the check for `Contract`, `Proof`, `Review`, `Decisions`) is not in the
  required checks of any repo in `quilombo/infra/github`.
- `pr_artifacts_check.ts` asks for `Contract` and `Proof` only when a pull request changes
  contract files or comes from a `spec/` or `feat/` branch. A `renovate/` branch with no
  review therefore gets `success` with nothing published, even if the check were required.
- Tests exist but are not required in `capoeira` (`rust-linux`), `paje`
  (`adlc-and-test`) and `lago` (`schema-check`).
- A `Review` counts only when a person with write access, or a listed bot, posts it.
  No automatic reviewer exists.

## Decision

### 1. Renovate opens the pull request
One preset in `quilombo`, extended by every repo. Its pull request text carries the
`Contract` reference and the `## Decisions` section, so no one writes them by hand. An
agent may also open an update pull request. Both pass the same gates.

### 2. All four artifacts are required on every pull request
`Contract`, `Proof`, `Review` and `Decisions`, from an agent, from Renovate or from the
owner. Rollout order, so that nothing gets stuck halfway:

1. Make tests required where they are missing.
2. Run the automatic reviewer (`escarlate` suggested).
3. Require all four in the rule, then add `pr-artifacts` to the required checks.

Renovate is turned on after step 3.

### 3. Verification uses the released binary
`Proof` runs the released `hkit` program (renamed `pixies` by ADR-015, `hkit` kept as
alias), pinned by version and checksum, instead of a copied script. This covers the copies
ADR-015 names (`run_record/1` and contract validation). The PR Artifact scripts stay in
`quilombo`, because `hkit` has no such command.

### 4. Big and small updates
A **major** update is big: it gets `needs-owner` and waits for the owner. Other updates
are small. Both kinds need all four artifacts.

### 5. Versioning
- Everything on `main`, updates included, ships with the current milestone (`v0.4` as
  `v0.4.0`). No `x.x.1` branches and no feature flags for now.
- When something must be published before the milestone closes, such as a binary that CI
  needs, a pre-release is cut from `main`, marked as pre-release (`v0.4.0-rc.1`).
- `x.x.1` is kept for when outside users depend on a released version.

## Open questions for the owner
1. **Does a `0.x` minor bump (`0.3` to `0.4`) count as major?** Suggested: yes, because
   before `1.0` it often breaks.
2. **May a small update merge with no person looking?** ADR-008 keeps unsupervised
   production merges off, `REVIEW.md` keeps a person accountable for merges, and
   `VISION.md` puts the low-risk L3 pilot at `v1.0`. Suggested: allow it for dependency
   updates only, after step 3, with all gates green, as an early and narrow part of that
   pilot. Otherwise every update waits for the owner.

## Consequences
- An update to a workflow file in `quilombo` still waits for the owner, because
  `CODEOWNERS` covers `.github/workflows`.
- Requiring a `Review` on every pull request makes the reviewer a single point of
  failure: when it is down, a person with write access has to post the review.
- Forks are skipped by the publisher. Pull request creation is limited to collaborators,
  and **it is not verified** that the Renovate app can open one under that setting.

## Owner actions
Install the Renovate app, merge and apply the ruleset changes, and change repository
settings (auto-merge, if question 2 is yes; pull request creation, if the app is blocked).

## Rollback
Uninstall the app, or set the preset to disabled. Removing `pr-artifacts` from the
required checks restores today's behaviour.

## Exit criteria
- One real Renovate pull request carries the four artifacts for its HEAD SHA.
- A pull request missing one of them cannot merge.
