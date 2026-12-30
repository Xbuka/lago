---
type: ADR
id: LAG-ADR-016
title: "ADR-016: Automatic Dependency Updates Under the Same Gates as Any Change, and Release Versioning"
description: "Renovate opens update pull requests, an automatic reviewer reviews them, the four PR Artifacts are required on every pull request, and everything on main ships with the current milestone."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, dependencies, renovate, pr-artifacts, review, release, versioning]
related:
  - docs/intent.md
  - docs/adr/ADR-015-hkit-scope-and-no-platform-cli.md
  - docs/specs/LAG-S-012-dependency-update-flow.yaml
---

# ADR-016: Automatic Dependency Updates Under the Same Gates as Any Change

## Status
**Accepted (2026-12-30)** by the owner, who also approved starting `LAG-S-012`. The gate
(`LAG-T-012-03`) and the reviewer run in `quilombo` and `lago`; see Implementation notes.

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
- A `Review` counts only when a person with write access, or a listed bot, posts it. The
  check reads the rubric header and the SHA, not the verdict. No automatic reviewer that it
  trusts exists (`proposal-judge` covers ADRs and specs only).
- The other repos run the check from a pinned `quilombo` commit, so a changed rule reaches
  them only when each pin moves.

## Decision

### 1. Renovate opens the pull request
One preset in `quilombo`, extended by every repo. Its pull request text carries the
`Contract` reference and the `## Decisions` section, so no one writes them by hand. An
agent may also open an update pull request. Both pass the same gates.

### 2. All four artifacts are required on every pull request
`Contract`, `Proof`, `Review` and `Decisions`, from an agent, from Renovate or from the
owner. Rollout order, so that nothing gets stuck halfway:

1. Make tests required where they are missing.
2. Run the automatic reviewer (`tempo` code, run by `quilombo` CI).
3. Require all four in the rule, then add `pr-artifacts` to the required checks.

Renovate is turned on after step 3.

The gate reads the result, not only the presence, of the review:

- The review states a verdict. A blocking verdict keeps `pr-artifacts` red.
- A pull request labelled `needs-owner` stays red until the owner approves its HEAD SHA.
- The reviewer posts with its own GitHub App, separate from the pull request author.
- The gate runs from a pinned commit, never from the pull request being judged, and the
  required check is bound to the app that posts it.
- With `pause: true` in the intent, update pull requests stay red.
- `.github` has no code and stays outside: owner merges, no automatic merge.

### 3. Verification uses the released binary
The `Proof` of an update pull request runs the released `hkit` program (renamed `pixies` by ADR-015, `hkit` kept as
alias), pinned by version and checksum, instead of a copied script. This covers the copies
ADR-015 names (`run_record/1` and contract validation). The PR Artifact scripts stay in
`quilombo`, because `hkit` has no such command.

### 4. Rules for external dependencies
These rules read the **dependency's** version number. They have nothing to do with our
milestone versions.

| Rule | Decision |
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

Always big, whatever the version says: a change to a workflow or Action (it runs with write
tokens), a digest that changes under the same version, a version that is not SemVer, a
release without a date, and anything else the preset cannot classify. Engines and models
are never grouped.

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

## Implementation notes
- The reviewer is `tempo-review-pr`, called by `quilombo` from `workflow_run`, because GitHub
  blocks `pull_request_target` in public repositories.
- The gate reads each trusted reviewer's latest verdict for the HEAD SHA. `approve` passes,
  `needs the owner` also needs the owner's approval, `changes requested` fails. One
  reviewer's approval does not lift another's objection.
- The owner cannot approve their own pull request, so a `needs-owner` pull request under
  their account is merged with the ruleset bypass.
- A wrong verdict or a reviewer outage does not block for good. For a wrong verdict the owner
  merges with the ruleset bypass, because another approval does not lift it. When the reviewer
  is down, a person with write access may also post the review.
- The reviewer job fails closed after 30 minutes or on a change too large to review.
- The reviewer needs a runner labelled `agy-judge` registered for each repo that calls it.

## Narrow exception to the merge rule
Small dependency updates merge with no person looking, after step 3 and with all four
artifacts green. This is an early, narrow part of the low-risk L3 pilot that `LAG-M-V1.0`
lists, and an exception to the production merge rule of ADR-008 and to the accountable
person of `REVIEW.md`, for dependency updates only. Every other merge is unchanged. Both
`REVIEW.md` and `LAG-M-V0.4` record the exception.

## Consequences
- Workflow updates wait for the owner in every repo; each one gets a `CODEOWNERS` entry
  for `.github/workflows`, since only `quilombo` has it today.
- `tempo` runs `main` on the owner's Mac each night (`mac-medallion.yml`, when enabled), so
  merged dependency code can reach it. Its runtime dependencies are `needs-owner`.
- The ruleset requires up-to-date branches: each merge gives the other update branches a
  new HEAD, which needs new `Proof` and `Review`.
- Requiring a `Review` on every pull request makes the reviewer a single point of
  failure: when it is down, a person with write access has to post the review.
- Forks are skipped by the publisher. Pull request creation is limited to collaborators,
  and **it is not verified** that the Renovate app can open one under that setting.

## Owner actions
Create the reviewer's GitHub App, install the Renovate app, and merge and apply the
OpenTofu changes (rulesets, auto-merge, and pull request creation if the app is blocked).

## Rollback
Uninstall the app, or set the preset to disabled. Removing `pr-artifacts` from the
required checks restores today's behaviour.

## Exit criteria
- One real Renovate pull request carries the four artifacts for its HEAD SHA.
- A pull request missing one of them cannot merge.
