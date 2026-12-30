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
**Proposed (2026-12-30).** Nothing is implemented. The dependency rules are not approved yet.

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

### 4. Rules for external dependencies (suggested, not yet approved)
These rules read the **dependency's** version number. They have nothing to do with our
milestone versions.

| Rule | Proposal |
| --- | --- |
| Small (`patch`, and `minor` from `1.0` on; `patch` in `0.x`) | merges by itself with all four artifacts green |
| Big (`major`, and a `minor` in `0.x`) | `needs-owner`, waits for the owner |
| Release age | at least 7 days old before the pull request opens, against compromised releases |
| Security fix | skips the wait, never the artifacts |
| Pinning | exact versions in lockfiles and commit SHAs; they change only by pull request |
| Inference engines and models | also need a performance comparison (`bench` label, `Bench A-B`) |
| Grouping | small updates in one weekly pull request; big ones one by one |

The version number is the starting point. The reviewer also reads the dependency's release
notes, which can only **raise** the risk: a small update that announces a breaking change
becomes big, and a big one never becomes small. Release notes are untrusted data, never
instructions.

Renovate's own documentation excludes `0.x` from automatic merging, because SemVer lets
it break at any time.

### 5. Versioning
The platform default is [Semantic Versioning 2.0.0](https://semver.org/) with
[Conventional Commits](https://www.conventionalcommits.org/) (the squash commit title
included).

- The milestone sets the minor version: `v0.4` is released as `v0.4.0`. Everything on
  `main` before that release, updates included, ships in it, with no feature flags.
- A fix after a release is a patch (`v0.4.1`). How it is cut when `main` already holds
  work for the next milestone is decided when the first one is needed.
- When something must be published before the milestone closes, such as a binary that CI
  needs, a pre-release is cut from `main`, marked as pre-release (`v0.4.0-rc.1`).

Today's release scripts only map a milestone to `x.y.0`, so patch releases need a later
change. A check that enforces the commit format is not part of this proposal.

## Open questions for the owner
1. **Are the rules of section 4 right?**
2. **The merge without a person** in that table goes beyond what is allowed today:
   ADR-008 keeps unsupervised production merges off, `REVIEW.md` keeps a person accountable
   for merges, and `VISION.md` puts the low-risk L3 pilot at `v1.0`. Approving the table
   means allowing it for dependency updates only, after step 3, as a narrow part of that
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
settings (auto-merge, if small updates merge by themselves; pull request creation, if the app is blocked).

## Rollback
Uninstall the app, or set the preset to disabled. Removing `pr-artifacts` from the
required checks restores today's behaviour.

## Exit criteria
- One real Renovate pull request carries the four artifacts for its HEAD SHA.
- A pull request missing one of them cannot merge.
